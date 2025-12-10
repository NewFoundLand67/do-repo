import { motion } from 'framer-motion';

export function Hero() {
    const handleDownload = () => {
        // Scroll to sign-up section
        document.getElementById('signup')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 py-20">
            {/* Breathing Orange Halo Background */}
            <motion.div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                initial={{ opacity: 0.3, scale: 1 }}
                animate={{
                    opacity: [0.3, 0.8, 0.3],
                    scale: [1, 1.1, 1],
                }}
                transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: [0.4, 0.0, 0.2, 1], // Spring-like easing
                }}
            >
                <div
                    className="w-[600px] h-[600px] rounded-full blur-3xl"
                    style={{
                        background: 'radial-gradient(circle, #FF5C00 0%, transparent 70%)',
                    }}
                />
            </motion.div>

            {/* Content */}
            <div className="relative z-10 max-w-4xl mx-auto text-center">
                {/* Floating Logo - Smaller and above header */}
                <motion.div
                    className="mb-8 flex justify-center"
                    animate={{
                        y: [0, -10, 0],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                >
                    <img
                        src="/logo.png"
                        alt="Halum Logo"
                        className="w-16 h-16 object-contain drop-shadow-lg"
                    />
                </motion.div>

                {/* Hero Header */}
                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                    Organize, Retrieve, Simplify
                    <br />
                    <span className="text-primary">- Halum</span>
                </h1>

                <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
                    Organize and retrieve your photos simply by prompting, let AI do the rest.
                </p>

                {/* CTA Button - Electron App Style */}
                <button
                    onClick={handleDownload}
                    className="px-8 py-3 bg-[#E5E5E5] dark:bg-[#2A2A2A] text-foreground text-lg font-medium rounded-md
                     border border-border hover:bg-muted transition-colors duration-200
                     shadow-sm hover:shadow-md active:scale-95"
                >
                    Download now
                </button>

                {/* Feature Boxes */}
                <div className="mt-16 flex flex-wrap justify-center gap-6">
                    <FeatureBox text="100% Private" />
                    <FeatureBox text="Lightning Fast" />
                    <FeatureBox text="AI-Powered" />
                </div>
            </div>
        </section>
    );
}

function FeatureBox({ text }: { text: string }) {
    return (
        <div className="px-6 py-3 border-2 border-border rounded-lg bg-background/50 backdrop-blur-sm
                    hover:border-primary/50 transition-colors duration-300">
            <span className="text-lg font-medium">{text}</span>
        </div>
    );
}
