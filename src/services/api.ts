import axios from 'axios';

const BASE_URL = 'https://saavn.sumit.co/api';

export const musicApi = {
    searchSongs: async (query: string, page: number = 1, limit: number = 20) => {
        try {
            const response = await axios.get(`${BASE_URL}/search/songs`, {
                params: { query, page, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Error searching songs:', error);
            throw error;
        }
    },

    searchAlbums: async (query: string, page: number = 1, limit: number = 20) => {
        try {
            const response = await axios.get(`${BASE_URL}/search/albums`, {
                params: { query, page, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Error searching albums:', error);
            throw error;
        }
    },

    getSongDetails: async (id: string) => {
        try {
            const response = await axios.get(`${BASE_URL}/songs/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error getting song details:', error);
            throw error;
        }
    },

    getSongSuggestions: async (id: string) => {
        try {
            const response = await axios.get(`${BASE_URL}/songs/${id}/suggestions`);
            return response.data;
        } catch (error) {
            console.error('Error getting song suggestions:', error);
            throw error;
        }
    },

    getArtists: async (query: string = 'top artists', page: number = 1, limit: number = 20) => {
        try {
            const response = await axios.get(`${BASE_URL}/search/artists`, {
                params: { query, page, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Error getting artists:', error);
            throw error;
        }
    },

    getArtistById: async (id: string) => {
        try {
            const response = await axios.get(`${BASE_URL}/artists`, {
                params: { id }
            });
            return response.data;
        } catch (error) {
            console.error('Error getting artist details:', error);
            throw error;
        }
    },

    getArtistSongs: async (id: string, page: number = 1) => {
        try {
            const response = await axios.get(`${BASE_URL}/artists/songs`, {
                params: { id, page }
            });
            return response.data;
        } catch (error) {
            console.error('Error getting artist songs:', error);
            throw error;
        }
    },

    getArtistAlbums: async (id: string, page: number = 1) => {
        try {
            const response = await axios.get(`${BASE_URL}/artists/albums`, {
                params: { id, page }
            });
            return response.data;
        } catch (error) {
            console.error('Error getting artist albums:', error);
            throw error;
        }
    },

    getAlbumDetails: async (id: string) => {
        try {
            const response = await axios.get(`${BASE_URL}/albums`, {
                params: { id }
            });
            return response.data;
        } catch (error) {
            console.error('Error getting album details:', error);
            throw error;
        }
    }
};
