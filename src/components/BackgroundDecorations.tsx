export default function BackgroundDecorations() {
  const animals = [
    { emoji: '🐰', top: '8%', left: '5%', delay: '0s', size: '2.5rem' },
    { emoji: '🐻', top: '15%', right: '8%', delay: '1s', size: '2.8rem' },
    { emoji: '🐱', top: '35%', left: '3%', delay: '2s', size: '2.2rem' },
    { emoji: '🐶', top: '55%', right: '5%', delay: '0.5s', size: '2.6rem' },
    { emoji: '🐥', top: '70%', left: '7%', delay: '1.5s', size: '2rem' },
    { emoji: '🦊', top: '85%', right: '10%', delay: '2.5s', size: '2.3rem' },
    { emoji: '🐧', top: '45%', right: '3%', delay: '3s', size: '2.1rem' },
    { emoji: '🐹', top: '25%', left: '8%', delay: '0.8s', size: '2rem' },
    { emoji: '🦋', top: '60%', left: '2%', delay: '1.8s', size: '1.8rem' },
    { emoji: '🌸', top: '10%', left: '50%', delay: '0.3s', size: '1.5rem' },
    { emoji: '🌼', top: '75%', right: '15%', delay: '2.2s', size: '1.5rem' },
    { emoji: '⭐', top: '20%', left: '45%', delay: '1.2s', size: '1.3rem' },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {animals.map((item, i) => (
        <span
          key={i}
          className="absolute animate-float opacity-20 select-none"
          style={{
            top: item.top,
            left: item.left,
            right: item.right,
            fontSize: item.size,
            animationDelay: item.delay,
            animationDuration: `${4 + (i % 3)}s`,
          } as React.CSSProperties}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
