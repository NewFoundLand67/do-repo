export function Footer() {
    return (
        <footer className="py-12 px-6 border-t border-border bg-muted/10">
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-3 mb-4">
                            <img src="/logo.png" alt="Halum" className="w-10 h-10" />
                            <span className="text-2xl font-bold">Halum</span>
                        </div>
                        <p className="text-muted-foreground max-w-sm">
                            AI-powered photo organization that respects your privacy.
                            Local-first, lightning-fast, and effortless.
                        </p>
                    </div>

                    {/* Product */}
                    <div>
                        <h4 className="font-semibold mb-4">Product</h4>
                        <ul className="space-y-2 text-muted-foreground">
                            <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
                            <li><a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a></li>
                            <li><a href="#signup" className="hover:text-primary transition-colors">Download</a></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="font-semibold mb-4">Company</h4>
                        <ul className="space-y-2 text-muted-foreground">
                            <li><a href="#" className="hover:text-primary transition-colors">About</a></li>
                            <li><a href="#" className="hover:text-primary transition-colors">Privacy</a></li>
                            <li><a href="#" className="hover:text-primary transition-colors">Terms</a></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} Halum. All rights reserved.
                    </p>
                    <div className="flex gap-6">
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                            Twitter
                        </a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                            GitHub
                        </a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                            Discord
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
