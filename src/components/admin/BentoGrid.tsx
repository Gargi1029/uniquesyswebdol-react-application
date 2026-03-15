'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface BentoCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
  onClick?: () => void;
}

export function BentoCard({
  title,
  description,
  icon,
  children,
  className = '',
  colSpan = 1,
  rowSpan = 1,
  onClick,
}: BentoCardProps) {
  return (
    <motion.div
      className={`relative overflow-hidden rounded-3xl p-6 group cursor-pointer ${className}`}
      style={{
        gridColumn: `span ${colSpan}`,
        gridRow: `span ${rowSpan}`,
        backdropFilter: 'blur(40px)',
        background: 'rgba(255, 255, 255, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        boxShadow: '0 8px 32px rgba(31, 38, 135, 0.1)',
      }}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{
        scale: 1.02,
        boxShadow: '0 12px 40px rgba(31, 38, 135, 0.15)',
        background: 'rgba(255, 255, 255, 0.8)',
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 25,
      }}
      onClick={onClick}
    >
      {/* Animated gradient overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(26, 115, 232, 0.1), transparent 50%)',
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Header */}
      <div className="relative z-10 mb-4">
        <div className="flex items-center gap-3 mb-2">
          {icon && (
            <motion.div
              className="p-2 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, rgba(26, 115, 232, 0.1), rgba(66, 133, 244, 0.1))',
              }}
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {icon}
            </motion.div>
          )}
          <div className="flex-1">
            <motion.h3
              className="text-lg font-semibold"
              style={{ color: 'var(--admin-gray-900)' }}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {title}
            </motion.h3>
            {description && (
              <motion.p
                className="text-sm"
                style={{ color: 'var(--admin-gray-600)' }}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {description}
              </motion.p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {children}
      </motion.div>

      {/* Shimmer effect on hover */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(110deg, transparent 40%, rgba(255, 255, 255, 0.5) 50%, transparent 60%)',
        }}
        initial={{ x: '-100%' }}
        whileHover={{ x: '200%' }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      />
    </motion.div>
  );
}

interface BentoGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4;
}

export function BentoGrid({ children, columns = 3 }: BentoGridProps) {
  return (
    <motion.div
      className="grid gap-6 w-full"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: 'minmax(200px, auto)',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ staggerChildren: 0.1 }}
    >
      {children}
    </motion.div>
  );
}

// Stat Card Component
interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: ReactNode;
}

export function StatCard({ title, value, change, trend = 'neutral', icon }: StatCardProps) {
  const trendColors = {
    up: 'var(--admin-success)',
    down: 'var(--admin-error)',
    neutral: 'var(--admin-gray-600)',
  };

  return (
    <motion.div
      className="p-6 rounded-2xl relative overflow-hidden"
      style={{
        backdropFilter: 'blur(20px)',
        background: 'rgba(255, 255, 255, 0.7)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
      }}
      whileHover={{
        scale: 1.05,
        background: 'rgba(255, 255, 255, 0.9)',
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm" style={{ color: 'var(--admin-gray-600)' }}>
          {title}
        </span>
        {icon && (
          <motion.div
            whileHover={{ scale: 1.2, rotate: 360 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            {icon}
          </motion.div>
        )}
      </div>

      <motion.div
        className="text-3xl font-bold mb-2"
        style={{ color: 'var(--admin-gray-900)' }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
      >
        {value}
      </motion.div>

      {change && (
        <motion.div
          className="text-sm font-medium"
          style={{ color: trendColors[trend] }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {change}
        </motion.div>
      )}

      {/* Animated background blob */}
      <motion.div
        className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-10"
        style={{
          background: 'linear-gradient(135deg, #1A73E8, #4285F4)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </motion.div>
  );
}
