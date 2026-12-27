import test from 'node:test';
import assert from 'node:assert/strict';
import { eventInstant,remaining,deadlinePassed,mapsLink,visibleSchedule } from '../src/utils/event.js';
import { validateRsvp,messageFor,whatsappUrl } from '../src/utils/rsvp.js';
import { validate } from '../src/utils/validate.js';
import { readData,exists } from '../scripts/read-data.js';
const data=readData();
const form={name:' Lea Guest ',attendance:'yes',guests:'3',note:' With joy & thanks! '};
const rules={maxGuests:4,deadline:NaN,now:0};

test('Beirut wall time uses the correct summer and winter offsets',()=>{
 assert.equal(new Date(eventInstant('2027-06-12T17:00','Asia/Beirut')).toISOString(),'2027-06-12T14:00:00.000Z');
 assert.equal(new Date(eventInstant('2027-01-12T17:00','Asia/Beirut')).toISOString(),'2027-01-12T15:00:00.000Z');
 assert.ok(Number.isNaN(eventInstant('2027-02-30T17:00','Asia/Beirut')));
 assert.ok(Number.isNaN(eventInstant('2027-03-14T02:15','America/New_York')));
});
test('countdown rolls units correctly and stops at zero',()=>{
 assert.deepEqual(remaining(90061000,0),{days:1,hours:1,minutes:1,seconds:1});
 assert.deepEqual(remaining(0,1000),{days:0,hours:0,minutes:0,seconds:0});
});
test('attendance validates required fields, message length and guests',()=>{
 assert.deepEqual(validateRsvp(form,rules).errors,{});
 assert.equal(validateRsvp({...form,guests:'5'},rules).errors.guests,'badGuests');
 assert.equal(validateRsvp({...form,guests:'1.2'},rules).errors.guests,'badGuests');
 assert.equal(validateRsvp({...form,attendance:'no',guests:'99'},rules).guests,0);
 assert.deepEqual(Object.keys(validateRsvp({...form,name:' ',attendance:'',note:'a'.repeat(501)},rules).errors),['name','attendance','note']);
});
test('deadline rejects requests at the boundary',()=>{
 assert.equal(deadlinePassed(2000,1999),false);
 assert.equal(validateRsvp(form,{...rules,deadline:2000,now:2000}).errors.deadline,'closed');
});
test('demo has no recipient and live messages are encoded in both languages',()=>{
 for(const lang of ['en','ar']){
  const message=messageFor(validateRsvp(form,rules),data.event,lang,data[lang]);
  assert.match(message,/With joy & thanks!/);
  assert.equal(whatsappUrl(data.settings,message),null);
  const url=new URL(whatsappUrl({demo:false,whatsapp:'12025550100'},message));
  assert.equal(url.searchParams.get('text'),message);
  const declined=messageFor(validateRsvp({...form,attendance:'no'},rules),data.event,lang,data[lang]);
  assert.ok(!declined.includes(data[lang].guests));
 }
});
test('directions only accept Google Maps HTTPS and visible items sort',()=>{
 assert.equal(mapsLink('https://www.google.com/maps/place/example'),true);
 assert.equal(mapsLink('https://www.google.com/maps-unrelated'),false);
 assert.equal(mapsLink('https://evil.example/maps'),false);
 assert.deepEqual(visibleSchedule([{visible:false,order:0},{visible:true,order:3},{visible:true,order:1}]).map(x=>x.order),[1,3]);
});
test('validates local images and catches unsafe or broken data',()=>{
 assert.deepEqual(validate(data,exists),[]);
 const broken=structuredClone(data);
 broken.event.heroFallback.src='/images/../bad.webp';
 broken.schedule.push({...broken.schedule[0]});
 broken.settings.demo=false;
 broken.settings.rsvpDeadline='2028-01-01T09:00';
 assert.match(validate(broken,exists).join('\n'),/existing local image[\s\S]*unique ID[\s\S]*verified WhatsApp[\s\S]*deadline/);
});
