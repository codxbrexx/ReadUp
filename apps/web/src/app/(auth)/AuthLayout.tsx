export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative min-h-screen w-full flex items-center justify-center"
      style={{ background: '#060810' }}
    >
      {/* Subtle ambient glow behind the card */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 20%, rgba(238,194,36,0.04) 0%, transparent 70%)',
        }}
      />
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
