"use client";

import { motion } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa6";

export function WhatsAppButton() {
  return (
    <motion.a
      href="https://wa.me/923330311577"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.5, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] hover:bg-[#20BA5C] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-colors duration-200"
    >
      <FaWhatsapp className="w-7 h-7 text-white" />
      <span className="sr-only">Chat on WhatsApp</span>
    </motion.a>
  );
}
