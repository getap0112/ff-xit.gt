const $ = id => document.getElementById(id);

$('go').onclick = async () => {
  $('status').textContent = 'Montando script...';

    const cfg = {
        nr: $('nr').checked,
            aim: $('aim').checked,
                ap: $('ap').checked,
                    lm: $('lm').checked
                      };

                        const res = await fetch('/.netlify/functions/injetar', {
                            method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(cfg)
                                      });

                                        const code = await res.text();

                                          // Salva arquivo .js pra injetar
                                            const blob = new Blob([code], { type: 'application/javascript' });
                                              const url = URL.createObjectURL(blob);
                                                const a = document.createElement('a');
                                                  a.href = url; a.download = 'frita-xit.js'; a.click(); a.remove();

                                                    $('status').textContent = 'Pronto! Use: frida -U -f com.dts.freefireth -l frita-xit.js';
                                                    };
                                                    