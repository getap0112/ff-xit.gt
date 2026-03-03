exports.handler = async (event) => {
      const c = JSON.parse(event.body);        // vieram do app.js

        const HEADER = `/*
        Inject gerado por FF-Xit
        Este código deve ser injetado com Frida
        Ex: frida -U -f com.dts.freefireth -l frita-xit.js
        */\n`;

          const CODE = `
          // -------- LIBS --------
          const libg = Process.findModuleByName("libg.so");
          const base = libg.base;

          // -------- HELPERS --------
          function writeFl(ptr, val){ Memory.writeFloat(ptr, val); }
          function readFl(ptr){ return Memory.readFloat(ptr); }
          function appBase(offset){ return base.add(offset); }

          // busca ponteiros de Player, ViewAngles, etc.
          const pLocal     = () => Memory.readPointer(appBase(0xABC123));
          const pEnemyList = () => Memory.readPointer(appBase(0xDEF456));
          const pViewAngle = appBase(0xAABBCCDD);

          // 1) NoRecoil 90%
          ${c.nr ? `
          Interceptor.replace(appBase(0x123ABC), new NativeCallback(function(){
              const recoilPtr = this.context.ecx.add(0x2F4);
                  const v = readFl(recoilPtr);
                      writeFl(recoilPtr, v * 0.1);   // mantém 10% = 90% reduzido
                      }, 'void', []));
                      ` : ''}

                      // 2) Anti-Pinadeira 100%
                      ${c.ap ? `
                      Interceptor.replace(appBase(0x456DEF), new NativeCallback(function(){
                          // dano de queda = 0
                              Memory.writeInt(this.context.esp.add(0x8), 0);
                              }, 'void', []));
                              ` : ''}

                              // 3) Limita pitch da mira (não passa da cabeça)
                              ${c.lm ? `
                              Interceptor.attach(appBase(0x789ABC), {
                                  onLeave(retval){
                                          const cur = retval.toInt32();
                                                  if(cur > 80) retval.replace(80);
                                                          if(cur < -80) retval.replace(-80);
                                                              }
                                                              });
                                                              ` : ''}

                                                              // 4) Aimbot 70% suavizado – sempre puxa pra cabeça
                                                              ${c.aim ? `
                                                              const MAX_FOV = 90;
                                                              const SMOOTH  = 0.3;           // 70% de força
                                                              setInterval(() => {
                                                                  const me   = pLocal();
                                                                      if(!me) return;
                                                                          const list = pEnemyList();
                                                                              if(!list) return;

                                                                                  let best    = null;
                                                                                      let bestAng = MAX_FOV;

                                                                                          // percorre lista de inimigos
                                                                                              for(let i = 0; i < 32; i++){
                                                                                                      const p = list.add(i * 0x4).readPointer();
                                                                                                              if(p.isNull()) continue;
                                                                                                                      const hp = Memory.readInt(p.add(0x320));
                                                                                                                              if(hp <= 0) continue;

                                                                                                                                      // ângulo para a cabeça
                                                                                                                                              const head3D   = p.add(0x90).readPointer();
                                                                                                                                                      const headX    = readFl(head3D.add(0x0));
                                                                                                                                                              const headY    = readFl(head3D.add(0x4));

                                                                                                                                                                      const my3D     = me.add(0x90).readPointer();
                                                                                                                                                                              const myX      = readFl(my3D.add(0x0));
                                                                                                                                                                                      const myY      = readFl(my3D.add(0x4));

                                                                                                                                                                                              const ang = Math.abs(Math.atan2(headY - myY, headX - myX) * (180 / Math.PI));
                                                                                                                                                                                                      if(ang < bestAng){ bestAng = ang; best = p; }
                                                                                                                                                                                                          }

                                                                                                                                                                                                              if(best && bestAng < MAX_FOV){
                                                                                                                                                                                                                      const angleNow = readFl(pViewAngle);
                                                                                                                                                                                                                              const angleTar = bestAng;
                                                                                                                                                                                                                                      const newAngle = angleNow + (angleTar - angleNow) * SMOOTH;
                                                                                                                                                                                                                                              writeFl(pViewAngle, newAngle);
                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                  }, 16);
                                                                                                                                                                                                                                                  ` : ''}
                                                                                                                                                                                                                                                  `;

                                                                                                                                                                                                                                                    return {
                                                                                                                                                                                                                                                        statusCode: 200,
                                                                                                                                                                                                                                                            headers: { 'Content-Type': 'text/plain' },
                                                                                                                                                                                                                                                                body: HEADER + CODE
                                                                                                                                                                                                                                                                  };
  };