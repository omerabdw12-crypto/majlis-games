const AD_FRAME_DOCUMENT = `<!doctype html>
<html>
<head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;width:320px;height:50px;overflow:hidden">
<script>
  atOptions = {
    'key' : '8da3f6986f2fec52248044bce5f9a524',
    'format' : 'iframe',
    'height' : 50,
    'width' : 320,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org"></script>
</body>
</html>`;

export function IsolatedIframeBanner() {
  return (
    <div
      aria-label="إعلان"
      className="relative z-40 flex min-h-[70px] shrink-0 justify-center px-2 pt-safe pb-[10px]"
    >
      <iframe
        title="إعلان"
        srcDoc={AD_FRAME_DOCUMENT}
        width={320}
        height={50}
        sandbox="allow-scripts allow-popups"
        referrerPolicy="no-referrer"
        className="block h-[50px] w-[320px] max-w-full border-0"
      />
    </div>
  );
}
