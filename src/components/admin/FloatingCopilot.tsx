'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Sparkles, X, Send, Maximize2, Minimize2 } from 'lucide-react';

export default function FloatingCopilot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [10, -10]);
  const rotateY = useTransform(x, [-100, 100], [-10, 10]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current || isOpen) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `I can help you with "${userMessage}". This is a liquid, intuitive admin experience!`,
        },
      ]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {!isOpen ? (
          // Floating Action Button
          <motion.button
            ref={buttonRef}
            key="fab"
            className="fixed bottom-6 right-6 z-50 rounded-full overflow-hidden group"
            style={{
              rotateX,
              rotateY,
              background: 'linear-gradient(135deg, #1A73E8 0%, #4285F4 100%)',
              boxShadow: '0 8px 32px rgba(26, 115, 232, 0.4)',
              width: 64,
              height: 64,
            }}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            whileHover={{ scale: 1.1, boxShadow: '0 12px 40px rgba(26, 115, 232, 0.5)' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            aria-label="Open AI Copilot"
          >
            {/* Animated ripple effect */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.3), transparent 70%)',
              }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />

            <div className="relative flex items-center justify-center w-full h-full">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
            </div>

            {/* Tooltip */}
            <motion.div
              className="absolute right-full mr-3 px-3 py-1.5 rounded-lg whitespace-nowrap text-sm"
              style={{
                backdropFilter: 'blur(20px)',
                background: 'rgba(0, 0, 0, 0.8)',
                color: 'white',
              }}
              initial={{ opacity: 0, x: 10 }}
              whileHover={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              Ask AI Copilot
            </motion.div>
          </motion.button>
        ) : (
          // Morphing Chat Interface
          <motion.div
            key="chat"
            className="fixed z-50 overflow-hidden"
            style={{
              backdropFilter: 'blur(40px)',
              background: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid rgba(26, 115, 232, 0.2)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
            }}
            initial={{
              bottom: 24,
              right: 24,
              width: 64,
              height: 64,
              borderRadius: 32,
            }}
            animate={{
              bottom: isExpanded ? 0 : 24,
              right: isExpanded ? 0 : 24,
              width: isExpanded ? '100vw' : 400,
              height: isExpanded ? '100vh' : 600,
              borderRadius: isExpanded ? 0 : 24,
            }}
            exit={{
              bottom: 24,
              right: 24,
              width: 64,
              height: 64,
              borderRadius: 32,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
            }}
          >
            {/* Header */}
            <motion.div
              className="flex items-center justify-between p-4 border-b"
              style={{ borderColor: 'rgba(26, 115, 232, 0.1)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #1A73E8 0%, #4285F4 100%)',
                  }}
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-5 h-5 text-white" />
                </motion.div>
                <div>
                  <h3 className="font-semibold text-sm" style={{ color: 'var(--admin-gray-900)' }}>
                    AI Copilot
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--admin-gray-600)' }}>
                    Liquid & Intuitive
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  className="p-2 rounded-xl"
                  style={{
                    background: 'rgba(26, 115, 232, 0.1)',
                    color: 'var(--admin-primary)',
                  }}
                  whileHover={{ scale: 1.05, background: 'rgba(26, 115, 232, 0.2)' }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsExpanded(!isExpanded)}
                  aria-label={isExpanded ? 'Minimize' : 'Maximize'}
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </motion.button>
                <motion.button
                  className="p-2 rounded-xl"
                  style={{
                    background: 'rgba(217, 48, 37, 0.1)',
                    color: 'var(--admin-error)',
                  }}
                  whileHover={{ scale: 1.05, background: 'rgba(217, 48, 37, 0.2)' }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Copilot"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>

            {/* Messages */}
            <motion.div
              className="flex-1 overflow-y-auto p-4 space-y-4"
              style={{ height: 'calc(100% - 140px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <motion.div
                    className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                    style={{
                      background: 'linear-gradient(135deg, rgba(26, 115, 232, 0.1), rgba(66, 133, 244, 0.1))',
                    }}
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles className="w-10 h-10" style={{ color: 'var(--admin-primary)' }} />
                  </motion.div>
                  <h4 className="text-lg font-semibold mb-2" style={{ color: 'var(--admin-gray-900)' }}>
                    Welcome to Liquid Copilot
                  </h4>
                  <p className="text-sm max-w-sm" style={{ color: 'var(--admin-gray-600)' }}>
                    Ask me anything about your admin panel, data, or get help with tasks. I'll respond with a liquid, intuitive experience.
                  </p>
                </div>
              )}

              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                >
                  <div
                    className="max-w-[80%] px-4 py-3 rounded-2xl"
                    style={{
                      background:
                        message.role === 'user'
                          ? 'linear-gradient(135deg, #1A73E8, #4285F4)'
                          : 'rgba(241, 243, 244, 1)',
                      color: message.role === 'user' ? 'white' : 'var(--admin-gray-900)',
                      boxShadow: message.role === 'user' 
                        ? '0 4px 12px rgba(26, 115, 232, 0.3)'
                        : '0 2px 8px rgba(0, 0, 0, 0.05)',
                    }}
                  >
                    {message.content}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div
                    className="px-4 py-3 rounded-2xl flex items-center gap-2"
                    style={{ background: 'rgba(241, 243, 244, 1)' }}
                  >
                    <motion.div
                      className="w-2 h-2 rounded-full"
                      style={{ background: 'var(--admin-gray-600)' }}
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 rounded-full"
                      style={{ background: 'var(--admin-gray-600)' }}
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 rounded-full"
                      style={{ background: 'var(--admin-gray-600)' }}
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Input */}
            <motion.div
              className="p-4 border-t"
              style={{ borderColor: 'rgba(26, 115, 232, 0.1)' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask anything..."
                  className="flex-1 px-4 py-3 rounded-2xl border-none outline-none"
                  style={{
                    background: 'rgba(241, 243, 244, 1)',
                    color: 'var(--admin-gray-900)',
                  }}
                />
                <motion.button
                  className="p-3 rounded-2xl"
                  style={{
                    background: 'linear-gradient(135deg, #1A73E8, #4285F4)',
                    color: 'white',
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSend}
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
