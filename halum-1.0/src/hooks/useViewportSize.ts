import { useState, useEffect } from 'react';

export interface ViewportSize {
    width: number;
    height: number;
}

export function useViewportSize(): ViewportSize {
    const [size, setSize] = useState<ViewportSize>({
        width: typeof window !== 'undefined' ? window.innerWidth : 1200,
        height: typeof window !== 'undefined' ? window.innerHeight : 800,
    });

    useEffect(() => {
        function handleResize() {
            setSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        }

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return size;
}
