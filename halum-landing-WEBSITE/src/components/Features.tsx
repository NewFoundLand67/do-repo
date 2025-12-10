import { motion } from 'framer-motion';

const features = [
    {
        icon: '🔒',
        title: 'Local-First Privacy',
        description: 'All processing happens on your device. Your photos never leave your computer.',
    },
    {
        icon: '🎯',
        title: 'Prompt-Driven Organization',
        description: 'Describe how you want your photos organized, and AI does the rest.',
    },
    {
        icon: '⚡',
        title: 'Lightning-Fast Search',
        description: 'Find any photo in milliseconds with natural language search.',
    },
    {
        icon: '🎨',
        title: 'Visual Understanding',
        description: 'AI recognizes faces, objects, scenes, and emotions in your photos.',
    },
];

export function Features() {
    return (
        <section className="py-24 px-6">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">
                        Powerful Features
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <FeatureCard {...feature} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function FeatureCard({ icon, title, description }: typeof features[0]) {
    return (
        <div className="p-8 rounded-xl border border-border bg-muted/10 theme-transition
                    hover:border-primary/50 hover:bg-muted/20 hover:-translate-y-1 
                    transition-all duration-300 group">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{title}</h3>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
        </div>
    );
}
