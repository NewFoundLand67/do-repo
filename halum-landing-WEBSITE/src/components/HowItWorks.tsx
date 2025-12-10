import { motion } from 'framer-motion';

const steps = [
    {
        number: '01',
        title: 'Drop Your Photos',
        description: 'Simply drag and drop your photo collection into Halum. Supports all major formats including RAW.',
        icon: '📁',
    },
    {
        number: '02',
        title: 'AI Analyzes Locally',
        description: 'Our AI processes your photos entirely on your device. No cloud uploads, complete privacy.',
        icon: '🧠',
    },
    {
        number: '03',
        title: 'Search Naturally',
        description: 'Find photos by describing what you\'re looking for. "Photos of mom at the beach" just works.',
        icon: '🔍',
    },
];

export function HowItWorks() {
    return (
        <section className="py-24 px-6 bg-muted/20">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">
                        How It Works
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Three simple steps to transform your photo chaos into organized bliss
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {steps.map((step, index) => (
                        <motion.div
                            key={step.number}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2 }}
                            className="relative"
                        >
                            <StepCard {...step} />
                        </motion.div>
                    ))}
                </div>

                {/* Connecting Lines (Desktop) */}
                <div className="hidden md:block absolute inset-0 pointer-events-none">
                    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#FF5C00" stopOpacity="0.2" />
                                <stop offset="50%" stopColor="#FF5C00" stopOpacity="0.5" />
                                <stop offset="100%" stopColor="#FF5C00" stopOpacity="0.2" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>
            </div>
        </section>
    );
}

function StepCard({ number, title, description, icon }: typeof steps[0]) {
    return (
        <div className="relative p-8 rounded-xl bg-background border border-border theme-transition
                    hover:border-primary/50 hover:-translate-y-2 transition-all duration-300
                    group">
            {/* Step Number */}
            <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-primary text-white 
                      flex items-center justify-center font-bold text-lg shadow-lg">
                {number}
            </div>

            {/* Icon */}
            <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-300">
                {icon}
            </div>

            {/* Content */}
            <h3 className="text-2xl font-bold mb-3">{title}</h3>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
        </div>
    );
}
