export function IsolatedIframeBanner() {
  return (
    <div
      aria-label="إعلان"
      className="relative z-40 flex min-h-[60px] w-full items-center justify-center bg-black/40 py-1 mb-2"
    >
      <iframe
        title="إعلان"
        src="/ad-banner.html"
        width={320}
        height={50}
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
        className="block h-[50px] w-[320px] border-0 overflow-hidden"
      />
    </div>
  );
}
