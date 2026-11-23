// Progress exists only in the live player, never in browser storage.
(() => {
  const owner = window.parent !== window ? window.parent : window;
  const fresh = () => ({ rooms: {}, interviews: {}, story: { order: [], pending: [], endingSeen: false } });
  const state = owner.HotelGameState || (owner.HotelGameState = fresh());
  window.readRoomProgress = n => new Set(state.rooms[n] || []);
  window.saveRoomProgress = (n, items) => { state.rooms[n] = [...items]; };
  window.hasReadInterview = n => Boolean(state.interviews[n]);
  window.markInterviewRead = n => { state.interviews[n] = true; window.queueFirstClearSubtitle(n); };
  window.HOTEL_STORY_MESSAGES = ['J는 누구지?','J에 대한 애틋함이 느껴져.','어쩌면 이 호텔 전체가 J의 것일지도...','듣다보니 J가 낯설지가 않아.','다들 J를 사랑하나봐.'];
  window.readHotelStory = () => ({ ...state.story, order: [...state.story.order], pending: [...state.story.pending] });
  window.saveHotelStory = story => { state.story = { ...story, order: [...story.order], pending: [...story.pending] }; };
  window.queueFirstClearSubtitle = n => {
    const story = window.readHotelStory();
    if (window.readRoomProgress(n).size !== 3 || !state.interviews[n] || story.order.includes(n)) return;
    story.order.push(n); story.pending.push(story.order.length); window.saveHotelStory(story);
  };
  window.resetFirstClearStoryIfUnfinished = () => {};
  window.hotelStoryReady = () => state.story.order.length === 6 && Array.from({ length: 6 }, (_, i) => window.readRoomProgress(i + 1).size === 3 && state.interviews[i + 1]).every(Boolean);
})();
