import React from 'react';

export const AdsterraBanner: React.FC = () => {
  const adHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; background: transparent; }
        </style>
      </head>
      <body>
        <script type="text/javascript">
          atOptions = {
            'key' : 'bca8c8a3e26097ebcf67d0faed4f9b67',
            'format' : 'iframe',
            'height' : 50,
            'width' : 320,
            'params' : {}
          };
        <\/script>
        <script type="text/javascript" data-cfasync="false" src="https://bauval.org/22/bca8c8a3e26097ebcf67d0faed4f9b67"><\/script>
      </body>
    </html>
  `;

  return (
    <div style={{ width: '100%', display: 'flex', justifyContent: 'center', margin: '16px 0', minHeight: '52px' }}>
      <iframe
        title="Adsterra Banner"
        srcDoc={adHtml}
        style={{ width: '320px', height: '50px', border: 'none', overflow: 'hidden' }}
        scrolling="no"
      />
    </div>
  );
};
