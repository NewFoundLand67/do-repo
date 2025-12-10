import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"

export function ThemeToggle() {
    const [theme, setTheme] = useState<"light" | "dark">("dark")

    useEffect(() => {
        const root = window.document.documentElement
        root.classList.remove("light", "dark")
        root.classList.add(theme)
    }, [theme])

    const toggleTheme = () => {
        setTheme(theme === "light" ? "dark" : "light")
    }

    return (
        <button
            onClick={toggleTheme}
            className={`relative inline-flex h-10 w-20 items-center rounded-full transition-colors duration-300 focus:outline-none ${theme === "dark" ? "bg-[#2A2A2A]" : "bg-[#E5E7EB]"
                }`}
            aria-label="Toggle theme"
        >
            {/* Sun Icon (Left) - Visible when Light Mode (Knob is Right) */}
            <div className="absolute left-2 z-0 flex h-6 w-6 items-center justify-center">
                <Sun className="h-5 w-5 text-gray-800" />
            </div>

            {/* Moon Icon (Right) - Visible when Dark Mode (Knob is Left) */}
            <div className="absolute right-2 z-0 flex h-6 w-6 items-center justify-center">
                <Moon className="h-5 w-5 text-white" />
            </div>

            {/* Knob - Slides between Left (Dark) and Right (Light) */}
            <div
                className={`absolute h-8 w-8 rounded-full shadow-md transition-all duration-300 ease-in-out z-10
          ${theme === "dark"
                        ? "bg-white translate-x-1"
                        : "bg-[#2A2A2A] translate-x-11"
                    }
        `}
            />
        </button>
    )
}
