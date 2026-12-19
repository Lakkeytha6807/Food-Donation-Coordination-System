import { motion } from 'framer-motion';
import { Utensils } from 'lucide-react';

export default function LoadingAnimation({ text = 'Preparing fresh listings...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3.8rem 1.5rem',
        gap: '1.1rem',
        textAlign: 'center'
      }}
    >
      <div style={{ position: 'relative', width: 82, height: 82 }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '4px solid #FFE4CE',
            borderTopColor: '#1F5439',
            borderRightColor: '#E84E3B'
          }}
        />
        <motion.div
          animate={{ scale: [0.92, 1.06, 0.92] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            inset: 13,
            borderRadius: '50%',
            background: '#FFF2E6',
            color: '#1F5439',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Utensils size={26} />
        </motion.div>
      </div>
      <p style={{ color: 'var(--color-text-muted)', fontWeight: 600, margin: 0 }}>
        {text}
      </p>
    </div>
  );
}
