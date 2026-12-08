import React, { useEffect, useRef } from 'react';

export const AdNative: React.FC = () => {
  const containerId = 'container-a55f9a09f6b11e410b601a616898ad69';
  const nativeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!nativeRef.current) return;
    
    if (!document.getElementById(containerId)) {
      const div = document.createElement('div');
      div.id = containerId;
      nativeRef.current.appendChild(div);
    }

    const scriptId = 'adsterra-native-script-a55f9a09f6b11e410b601a616898ad69';
    if (!document.getElementById(scriptId)) {
      const scriptAd = document.createElement('script');
      scriptAd.id = scriptId;
      scriptAd.async = true;
      scriptAd.fetchPriority = 'high';
      scriptAd.setAttribute('data-cfasync', 'false');
      scriptAd.src = 'https://bauval.org/21/a55f9a09f6b11e410b601a616898ad69';
      document.head.appendChild(scriptAd);
    }
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 text-center overflow-hidden my-6">
      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">Sponsored Content</div>
      <div ref={nativeRef}>
        <div id={containerId} className="mx-auto min-h-[90px] flex items-center justify-center"></div>
      </div>
    </div>
  );
};
