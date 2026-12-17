"use client";

import { MessageCircle } from "lucide-react";

interface WhatsAppWidgetProps {
  whatsappNumber?: string;
}

export function WhatsAppWidget({
  whatsappNumber = "919611025054",
}: WhatsAppWidgetProps) {
  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        "Hello Likedesign Cutters, I would like assistance choosing CNC cutting tools."
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Likedesign Cutters"
      className="fixed bottom-20 right-3 z-30 inline-flex h-11 w-11 sm:h-12 sm:w-12 sm:right-5 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#16A34A] lg:bottom-5 print:hidden"
    >
      <MessageCircle className="h-6 w-6 fill-current" />
    </a>
  );
}
