import React, { useEffect, useRef } from 'react';

export const AdBanner: React.FC = () => {
  const adContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!adContainerRef.current) return;
    
    // Clear previous ad if any
    adContainerRef.current.innerHTML = '';

    const scriptOptions = document.createElement('script');
    scriptOptions.type = 'text/javascript';
    scriptOptions.innerHTML = `
      atOptions = {
        'key' : 'bca8c8a3e26097ebcf67d0faed4f9b67',
        'format' : 'iframe',
        'height' : 50,
        'width' : 320,
        'params' : {}
      };
    `;

    const scriptAd = document.createElement('script');
    scriptAd.type = 'text/javascript';
    scriptAd.setAttribute('data-cfasync', 'false');
    scriptAd.src = 'https://bauval.org/22/bca8c8a3e26097ebcf67d0faed4f9b67';

    adContainerRef.current.appendChild(scriptOptions);
    adContainerRef.current.appendChild(scriptAd);
  }, []);

  return (
    <div className="flex justify-center my-4 overflow-hidden min-h-[50px]">
      <div ref={adContainerRef}></div>
    </div>
  );
};
