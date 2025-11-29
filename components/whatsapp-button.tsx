"use client"

import { motion } from "framer-motion"
import { MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface WhatsAppButtonProps {
  phoneNumber?: string
  message?: string
  className?: string
}

export function WhatsAppButton({
  phoneNumber = "+966554352108", // Default support number (Saudi)
  message = "Hello! I'm interested in your products.",
  className = ""
}: WhatsAppButtonProps) {
  // Prepare URL once per render; wa.me requires digits only.
  const sanitizedNumber = String(phoneNumber).trim().replace(/[^\d]/g, "")
  const encodedMessage = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${sanitizedNumber}?text=${encodedMessage}`

  // Fallback handler (in case target _blank is blocked, or user settings disable new tabs)
  const handleClick = (e: React.MouseEvent) => {
    // Allow normal anchor behavior first; if popup blocked & prevented -> force same-tab.
    // Some strict browsers might block target _blank programmatically; we force location.
    setTimeout(() => {
      // If user remains on same origin after short delay, force navigation.
      if (window.location.href.indexOf(sanitizedNumber) === -1) {
        // Only redirect if not already leaving.
        window.location.href = whatsappUrl
      }
    }, 300)
  }

  return (
    <motion.div
      className={`fixed bottom-6 right-6 z-50 ${className}`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, duration: 0.5, type: "spring", stiffness: 200 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact us on WhatsApp"
        onClick={handleClick}
      >
        <Button
          className="rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 h-12 w-12 p-0"
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
      </a>
      {/* Floating animation circle (non-interactive so it won't block clicks) */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-full bg-green-500 opacity-20"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0, 0.2],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    </motion.div>
  )
}


