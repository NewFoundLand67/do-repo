import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Photo, ChaosPosition, StackPosition } from '@/utils/layoutAlgorithms';

interface PhotoCardProps {
    photo: Photo;
    state: 'chaos' | 'organized';
    chaosPosition: ChaosPosition;
    stackPosition: StackPosition;
    isStackHovered: boolean;
    zIndex: number;
}

export function PhotoCard({
    photo,
    state,
    chaosPosition,
    stackPosition,
    isStackHovered,
    zIndex
}: PhotoCardProps) {
    const [isHovered, setIsHovered] = useState(false);

    // Determine current position based on state
    const position = state === 'chaos' ? {
        x: chaosPosition.x,
        y: chaosPosition.y,
        rotate: chaosPosition.rotate,
        scale: chaosPosition.scale,
    } : {
        x: stackPosition.x,
        y: isStackHovered
            ? stackPosition.y + stackPosition.positionInStack * 20
            : stackPosition.y,
        rotate: isStackHovered
            ? stackPosition.positionInStack * 5
            : stackPosition.rotate,
        scale: 1,
    };

    return (
        <motion.div
            layout
            layoutId={`photo-${photo.id}`}
            initial={{
                x: chaosPosition.x,
                y: chaosPosition.y,
                rotate: chaosPosition.rotate,
                scale: chaosPosition.scale,
            }}
            animate={position}
            whileHover={{
                y: position.y - 10,
                scale: isHovered ? 1.05 : position.scale,
                zIndex: 999,
            }}
            transition={{
                type: 'spring',
                stiffness: state === 'chaos' ? 100 : 120,
                damping: state === 'chaos' ? 20 : 25,
                delay: state === 'organized' ? stackPosition.stackIndex * 0.15 : photo.id * 0.05,
            }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="photo-card absolute"
            style={{ zIndex: isHovered ? 999 : zIndex }}
        >
            {/* Polaroid container */}
            <div className="bg-white p-2 pb-10 rounded-sm shadow-2xl">
                <img
                    src={`file://${photo.path}`}
                    alt={photo.filename}
                    className="w-[200px] h-[200px] object-cover bg-gray-200"
                />
            </div>

            {/* Metadata overlay on hover */}
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute bottom-2 left-2 right-2 bg-black/80 text-white text-xs p-2 rounded backdrop-blur-sm"
                    >
                        <p className="font-medium truncate">{photo.filename}</p>
                        <p className="text-gray-300">
                            Match: {(photo.similarity * 100).toFixed(0)}%
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
