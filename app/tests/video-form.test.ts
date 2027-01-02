import { expect, it } from 'vitest';
import { toVideoForm, toVideoRow, validateVideo } from '@/admin/video-form';

const today = '2027-01-02';
const good = { ...toVideoForm(), title: 'البحر', url: 'https://youtube.com/shorts/vG0nd3044pc?si=x', place: 'sharm', owner: 'own' as const };
const wrong = (change: object, publishing = true) => Object.keys(validateVideo({ ...good, ...change }, today, publishing)).sort();

it('asks for what a video needs', () => {
  expect(wrong({})).toEqual([]);
  expect(Object.keys(validateVideo(toVideoForm(), today, false)).sort()).toEqual(['owner', 'place', 'title', 'url']);
  expect(wrong({ filmedOn: '2027-02-01' })).toEqual(['filmedOn']);
});

it('publishes a partner video only with recorded permission', () => {
  const partner = { owner: 'partner' };
  expect(wrong(partner)).toEqual(['credit', 'rightsOn', 'rightsSource']);
  expect(wrong(partner, false)).toEqual([]);
  expect(wrong({ ...partner, credit: 'فندق', rightsSource: 'إيميل', rightsOn: today })).toEqual([]);
});

it('saves a tidy address and one place, and drops a partner left over', () => {
  expect(toVideoRow({ ...good, credit: 'قديم', rightsOn: today })).toMatchObject({
    url: 'https://www.youtube.com/shorts/vG0nd3044pc', city: 'sharm', hotel_id: null, credit: null, rights_on: null,
  });
  const row = toVideoRow({ ...good, place: 'some-id' });
  expect(row).toMatchObject({ city: null, hotel_id: 'some-id' });
  expect(toVideoForm(row).place).toBe('some-id');
});
