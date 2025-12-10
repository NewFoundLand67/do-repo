import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';

const GOOGLE_SHEETS_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE'; // Will be replaced after setup

export function SignUpCTA() {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!email || !email.includes('@')) {
            setStatus('error');
            setMessage('Please enter a valid email address');
            return;
        }

        setIsSubmitting(true);
        setStatus('idle');

        try {
            const response = await fetch(GOOGLE_SHEETS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    timestamp: new Date().toISOString(),
                }),
            });

            // Note: no-cors mode doesn't allow reading the response
            // We assume success if no error is thrown
            setStatus('success');
            setMessage('Thanks for signing up! We\'ll notify you when Halum launches.');
            setEmail('');

            // Reset after 5 seconds
            setTimeout(() => {
                setStatus('idle');
                setMessage('');
            }, 5000);
        } catch (error) {
            setStatus('error');
            setMessage('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section id="signup" className="py-24 px-6 bg-gradient-to-b from-background to-muted/20">
            <div className="max-w-4xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-4xl md:text-5xl font-bold mb-6">
                        Ready to Transform Your Photo Library?
                    </h2>
                    <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
                        Join the waitlist to be notified when Halum launches.
                        Early adopters get exclusive benefits!
                    </p>

                    {/* Sign-up Form */}
                    <form onSubmit={handleSubmit} className="max-w-md mx-auto mb-8">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                disabled={isSubmitting}
                                className="flex-1 px-6 py-4 rounded-lg border border-border bg-background 
                           text-foreground placeholder:text-muted-foreground
                           focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
                           disabled:opacity-50 disabled:cursor-not-allowed
                           transition-all duration-200"
                            />
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-8 py-4 bg-primary text-white font-semibold rounded-lg
                           hover:bg-primary/90 transition-all duration-300 hover:scale-105 active:scale-95
                           disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                           shadow-lg shadow-primary/50 hover:shadow-xl hover:shadow-primary/60
                           whitespace-nowrap"
                            >
                                {isSubmitting ? 'Joining...' : 'Join Waitlist'}
                            </button>
                        </div>

                        {/* Status Messages */}
                        {message && (
                            <motion.p
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`mt-4 text-sm ${status === 'success' ? 'text-success' : 'text-red-500'
                                    }`}
                            >
                                {message}
                            </motion.p>
                        )}
                    </form>

                    {/* Trust Indicators */}
                    <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <span className="text-success">✓</span>
                            <span>No spam, ever</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-success">✓</span>
                            <span>Unsubscribe anytime</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-success">✓</span>
                            <span>Early access benefits</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
