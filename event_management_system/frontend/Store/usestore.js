
import create from 'zustand';
import axios from 'axios';

export const useStore = create(set => ({
  profiles: [],
  events: [],
  currentProfile: null,
  fetchProfiles: async () => {
    const { data } = await axios.get('/api/profiles');
    set({ profiles: data.profiles });
  },
  fetchEventsForProfile: async (profileId) => {
    const { data } = await axios.get(`/api/profiles/${profileId}/events`);
    set({ events: data.events });
  }
}));
