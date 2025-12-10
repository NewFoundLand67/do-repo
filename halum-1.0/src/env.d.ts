/// <reference types="vite/client" />

interface Window {
    api: {
        getRecentPhotos: () => Promise<any[]>;
        getPhotoCount: () => Promise<number>;
    }
}
