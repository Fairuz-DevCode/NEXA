import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Bot, User, Sparkles, Truck, Ruler, PhoneCall, ExternalLink, RefreshCw } from 'lucide-react';
import { useAuth } from '../../modules/auth';
import { api } from '../services/api';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  actions?: Array<{ label: string; action: () => void; isPrimary?: boolean; link?: string }>;
}

export const NexaChatBot: React.FC = () => {
  const location = useLocation();
  const { currentUser } = useAuth();

  // Chatbot asisten belanja hanya untuk customer / guest, sembunyikan untuk admin
  if (currentUser?.role === 'admin' || location.pathname.startsWith('/admin')) {
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Halo! Saya Nexa AI Stylist & Customer Support. Ada yang bisa saya bantu terkait produk, rekomendasi ukuran sepatu, atau cek status resi pesanan Anda?',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Helper size calculation
  const calculateShoeSize = (cm: number) => {
    if (cm < 23) return 'EU 36';
    if (cm <= 23.5) return 'EU 37';
    if (cm <= 24.0) return 'EU 38';
    if (cm <= 24.5) return 'EU 39';
    if (cm <= 25.0) return 'EU 40';
    if (cm <= 25.5) return 'EU 41';
    if (cm <= 26.0) return 'EU 41 - 42';
    if (cm <= 26.5) return 'EU 42';
    if (cm <= 27.0) return 'EU 43';
    if (cm <= 27.5) return 'EU 44';
    if (cm <= 28.0) return 'EU 44 - 45';
    return 'EU 45 ke atas';
  };

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!manualText) setInput('');
    setIsTyping(true);

    const lower = textToSend.toLowerCase();

    setTimeout(async () => {
      let botReply = '';
      let actions: Array<{ label: string; action: () => void; isPrimary?: boolean; link?: string }> | undefined;

      // Intent 1: Human / WhatsApp CS Handoff
      if (
        lower.includes('cs') ||
        lower.includes('admin') ||
        lower.includes('manusia') ||
        lower.includes('komplain') ||
        lower.includes('retur') ||
        lower.includes('wa') ||
        lower.includes('whatsapp')
      ) {
        botReply = 'Baik, saya siap menghubungkan Anda langsung dengan Staf Support NEXA melalui WhatsApp resmi kami untuk penanganan lebih lanjut.';
        actions = [
          {
            label: 'Hubungi CS WhatsApp',
            isPrimary: true,
            link: 'https://wa.me/6281234567890?text=Halo%20Admin%20Nexa,%20saya%20butuh%20bantuan%20terkait%20pesanan%20saya.',
            action: () => {},
          },
        ];
      }
      // Intent 2: Shoe Sizing Guide
      else if (
        lower.includes('ukuran') ||
        lower.includes('size') ||
        lower.includes('chart') ||
        lower.includes('cm') ||
        /\d+(\.\d+)?\s*cm/.test(lower)
      ) {
        const cmMatch = lower.match(/(\d+(\.\d+)?)\s*cm/);
        if (cmMatch) {
          const cm = parseFloat(cmMatch[1]);
          const recommendedSize = calculateShoeSize(cm);
          botReply = `Untuk panjang telapak kaki ${cm} cm, ukuran rekomendasi Anda adalah ${recommendedSize}. Jika Anda menggunakan kaos kaki tebal atau memilih model Boots, kami sarankan naik 0.5 - 1 ukuran agar lebih nyaman.`;
        } else {
          botReply = 'Untuk rekomendasi ukuran sepatu yang pas, silakan ukur panjang telapak kaki Anda dari tumit hingga ujung jari terpanjang dalam centimeter (cm). Contoh: ketik "kaki saya 26.5 cm".';
        }
      }
      // Intent 3: Check Order / Tracking Resi
      else if (
        lower.includes('resi') ||
        lower.includes('order') ||
        lower.includes('pesanan') ||
        lower.includes('lacak') ||
        /ord-\d+/i.test(lower) ||
        /#?\d+/.test(lower)
      ) {
        const orderMatch = lower.match(/#?(\d+)/);
        if (orderMatch) {
          const orderId = orderMatch[1];
          try {
            const res = await api.get(`/shippings/order/${orderId}`);
            const data = res.data?.data;
            if (data) {
              botReply = `Pesanan #${orderId}:\n• Status Kirim: ${data.shipping_status || 'Diproses'}\n• Kurir: ${data.courier_name || 'JNE Regular'}\n• No. Resi (AWB): ${data.tracking_number || 'Belum diinput admin'}`;
            } else {
              botReply = `Informasi pesanan #${orderId} belum ditemukan atau masih dalam antrean validasi. Pastikan nomor pesanan sudah benar.`;
            }
          } catch {
            botReply = `Kami tidak dapat menemukan data pesanan #${orderId}. Pastikan Anda sudah login atau hubungi CS kami jika butuh bantuan manual.`;
          }
        } else {
          botReply = 'Untuk melacak status pesanan atau resi pengiriman, silakan ketik nomor pesanan Anda (contoh: "Cek pesanan 1" atau "#12").';
        }
      }
      // Intent 4: Catalog & Recommendations
      else if (lower.includes('sneaker') || lower.includes('sepatu') || lower.includes('katalog') || lower.includes('rekomendasi')) {
        botReply = 'Nexa memiliki koleksi unggulan mulai dari Sneakers High-Street, Formal Derby/Loafers, hingga Boots Outdoor. Anda dapat melihat seluruh katalog terkurasi kami:';
        actions = [
          {
            label: 'Jelajahi Koleksi Sneakers',
            isPrimary: true,
            link: '/product',
            action: () => {},
          },
        ];
      }
      // General Fallback
      else {
        botReply = 'Terima kasih atas pesan Anda! Saya dapat membantu Anda dengan:\n1. Pengecekan status resi pesanan (ketik nomor pesanan)\n2. Panduan ukuran sepatu (ketik panjang kaki dalam cm)\n3. Menghubungkan langsung ke CS Human Support';
      }

      const botMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'bot',
        text: botReply,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        actions,
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <>
      {/* ── FLOATING BUTTON (FAB) ── */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center justify-center w-14 h-14 bg-black text-white rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border-2 border-white/20"
            aria-label="Buka Nexa AI Chatbot"
          >
            {/* Live Indicator Pulse */}
            <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
            </span>

            <Bot className="w-6 h-6 text-white group-hover:rotate-6 transition-transform" />
          </button>
        )}
      </div>

      {/* ── EXPANDED CHAT MODAL ── */}
      {isOpen && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-50 w-[92vw] sm:w-[380px] h-[540px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200 font-body">
          {/* Header */}
          <div className="p-4 bg-black text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                <Bot className="w-5 h-5 text-blue-400" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-black"></span>
              </div>
              <div>
                <h3 className="text-xs font-extrabold font-headline tracking-wide flex items-center gap-1.5">
                  NEXA AI Assistant <Sparkles className="w-3 h-3 text-amber-400" />
                </h3>
                <p className="text-[10px] text-gray-400 font-label flex items-center gap-1">
                  Online • Siap Membantu 24/7
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
              title="Tutup Obrolan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Suggestion Pills */}
          <div className="px-3 py-2 bg-gray-50 border-b border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] font-label font-bold text-gray-700">
            <button
              onClick={() => handleSend('Cek status resi pesanan saya')}
              className="px-2.5 py-1 rounded-full bg-white border border-gray-200 hover:border-black shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Truck className="w-3 h-3 text-blue-600" /> Cek Resi
            </button>
            <button
              onClick={() => handleSend('Panduan rekomendasi ukuran sepatu')}
              className="px-2.5 py-1 rounded-full bg-white border border-gray-200 hover:border-black shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Ruler className="w-3 h-3 text-purple-600" /> Size Guide
            </button>
            <button
              onClick={() => handleSend('Hubungi Tim CS')}
              className="px-2.5 py-1 rounded-full bg-white border border-gray-200 hover:border-black shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <PhoneCall className="w-3 h-3 text-emerald-600" /> Live CS
            </button>
          </div>

          {/* Message List */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAFAF8]/50 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className={`max-w-[80%] ${msg.sender === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div
                    className={`p-3 rounded-2xl whitespace-pre-line leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-black text-white rounded-tr-xs'
                        : 'bg-white text-gray-800 border border-gray-200 shadow-xs rounded-tl-xs'
                    }`}
                  >
                    {msg.text}

                    {/* Action buttons if attached */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-gray-100 flex flex-col gap-1.5">
                        {msg.actions.map((act, idx) => (
                          <a
                            key={idx}
                            href={act.link}
                            target={act.link?.startsWith('http') ? '_blank' : '_self'}
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-label font-bold text-[11px] transition-colors shadow-xs"
                          >
                            <span>{act.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-gray-400 font-mono mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-gray-400 text-xs italic">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Nexa Bot sedang mengetik...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-gray-200 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Tanyakan produk, size, atau resi..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 py-2.5 px-3.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none transition-all placeholder:text-gray-400 text-gray-800"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-40 cursor-pointer shadow-xs shrink-0"
              title="Kirim Pesan"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default NexaChatBot;
