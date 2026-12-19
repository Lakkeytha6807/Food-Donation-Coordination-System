import { motion } from 'framer-motion';

export function FloatingProduceLayer() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 1
      }}
    >
      {/* Floating Tomato */}
      <motion.svg
        width="54"
        height="54"
        viewBox="0 0 64 64"
        style={{ position: 'absolute', top: '9%', left: '3%', opacity: 0.48 }}
        animate={{ y: [0, -14, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="32" cy="36" r="19" fill="#E84E3B" />
        <path
          d="M32 16C28 11 22 13 24 19C27 17 30 18 32 21C34 18 37 17 40 19C42 13 36 11 32 16Z"
          fill="#1F5439"
        />
        <path
          d="M24 29C22 33 22 38 25 42"
          stroke="#FFF9F2"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>

      {/* Floating Fresh Basil Leaf */}
      <motion.svg
        width="58"
        height="58"
        viewBox="0 0 64 64"
        style={{ position: 'absolute', top: '14%', right: '5%', opacity: 0.38 }}
        animate={{ y: [0, 15, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M52 12C28 12 12 28 12 52C36 52 52 36 52 12Z" fill="#4E9463" />
        <path d="M16 48L46 18" stroke="#1F5439" strokeWidth="3" strokeLinecap="round" />
      </motion.svg>

      {/* Floating Peach Citrus */}
      <motion.svg
        width="52"
        height="52"
        viewBox="0 0 64 64"
        style={{ position: 'absolute', bottom: '12%', left: '46%', opacity: 0.45 }}
        animate={{ y: [0, -11, 0], x: [0, 8, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="32" cy="32" r="22" fill="#FFE4CE" />
        <circle cx="32" cy="32" r="16" fill="#FFF9F2" />
        <path
          d="M32 18V46M18 32H46M22 22L42 42M42 22L22 42"
          stroke="#E84E3B"
          strokeWidth="2.4"
        />
      </motion.svg>

      {/* Floating Olive / Wheat Sprig */}
      <motion.svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        style={{ position: 'absolute', bottom: '9%', right: '7%', opacity: 0.3 }}
        animate={{ y: [0, 12, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M16 50C26 36 38 24 50 14"
          stroke="#1F5439"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="26" cy="33" rx="5" ry="9" transform="rotate(-35 26 33)" fill="#4E9463" />
        <ellipse cx="38" cy="24" rx="5" ry="9" transform="rotate(-35 38 24)" fill="#4E9463" />
        <ellipse cx="35" cy="40" rx="5" ry="9" transform="rotate(40 35 40)" fill="#E84E3B" />
      </motion.svg>
    </div>
  );
}

export function WarmMealIllustration({ size = 120 }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
    >
      <circle cx="70" cy="70" r="62" fill="#FFE4CE" />
      <motion.path
        d="M50 44C50 36 56 32 54 24"
        stroke="#E84E3B"
        strokeWidth="4"
        strokeLinecap="round"
        animate={{ y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      />
      <motion.path
        d="M70 40C70 32 76 28 74 20"
        stroke="#1F5439"
        strokeWidth="4"
        strokeLinecap="round"
        animate={{ y: [0, -6, 0], opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
      />
      <motion.path
        d="M90 44C90 36 96 32 94 24"
        stroke="#E84E3B"
        strokeWidth="4"
        strokeLinecap="round"
        animate={{ y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: 0.6 }}
      />
      <ellipse cx="70" cy="64" rx="40" ry="12" fill="#4E9463" />
      <path d="M30 64C30 92 48 106 70 106C92 106 110 92 110 64H30Z" fill="#1F5439" />
      <rect x="52" y="106" width="36" height="7" rx="3.5" fill="#143B27" />
      <circle cx="58" cy="61" r="6" fill="#E84E3B" />
      <circle cx="75" cy="59" r="5" fill="#FFF9F2" />
      <circle cx="86" cy="63" r="4.5" fill="#FFF4CC" />
    </motion.svg>
  );
}

export function HarvestBasketIllustration({ size = 110 }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="60" cy="60" r="54" fill="#E4F3E8" />
      <circle cx="44" cy="48" r="12" fill="#E84E3B" />
      <circle cx="66" cy="44" r="14" fill="#4E9463" />
      <circle cx="80" cy="52" r="10" fill="#FFF4CC" />
      <path d="M26 56H94L84 90C82 95 78 98 72 98H48C42 98 38 95 36 90L26 56Z" fill="#1F5439" />
      <rect x="22" y="52" width="76" height="9" rx="4.5" fill="#2D6F4E" />
      <path d="M40 68V88M60 68V88M80 68V88" stroke="#FFE4CE" strokeWidth="3" strokeLinecap="round" />
    </motion.svg>
  );
}
