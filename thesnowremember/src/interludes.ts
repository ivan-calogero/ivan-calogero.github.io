export const cuts = [
  {
    name: "Il posto vuoto",
    seconds: 16,
    lines: [
      "Mi ero già seduto al posto dell’altro uomo.",
      "Poi mi venne in mente che per portare via un caffè non occorreva una sedia.",
      "A chi l’avevano mandato?",
    ],
  },
  {
    name: "Una chiave sola",
    seconds: 17,
    lines: [
      "Sul registro avevo contato quattro visite. Le avevo chiamate quattro incontri.",
      "Hale lasciava la chiave anche quando usciva.",
      "Se Jim veniva qui da solo, che cosa veniva a prendere?",
    ],
  },
  {
    name: "Il pollice",
    seconds: 20,
    lines: [
      "Coprii lo 047 col pollice.",
      "La frode era ancora lì. Di Jim, sul foglio, non restava niente.",
      "Mi serviva qualcuno che avesse visto passare i suoi soldi.",
    ],
  },
  {
    name: "La nona sedia",
    seconds: 23,
    lines: [
      "Per anni avevo creduto che in quella stanza ci dovesse stare una culla.",
      "Lei ci aveva fatto entrare un turno di filanda.",
      "Se era pronta a perdere la paga, per chi valeva la pena rischiarla? Forse al telegrafo era rimasto un nome.",
    ],
  },
  {
    name: "La metà che viaggia",
    seconds: 19,
    lines: [
      "Il treno era partito. Lei no.",
      "Doyle consegnò la valigia al capostazione. Fin lì potevo seguirla.",
      "L’altra metà del tagliando doveva averla tenuta qualcuno.",
      "Volevo sapere perché, in fondo a quelle carte, c’era il nome di un custode.",
    ],
  },
];
export function eligible(h: (id: string) => boolean, read: Set<string>) {
  return [
    h("table") && h("ledger") && !h("carbon"),
    h("key") && !h("notes"),
    h("fraud") && !h("truth") && ["badge", "money", "freight"].every(h),
    h("risk") && h("evening") && read.has("photo") && !h("wire"),
    h("noTrain") && !["burial", "witness", "dental"].some(h),
  ];
}
function print(i: number, n: number) {
  const blank = n < 2 ? "<b>▓▓▓</b>" : "<b>047</b>";
  return [
    `
     _____________________        .------------.
    /  B.C. DINER    #318 /       | ::  ::  :: |
   /  ------------------ /        | ::  ::  :: |
  /   COFFEE     2  10¢ /         | ::  ::  :: |
 /    <b>1  TO GO</b>         /          |____________|
/_____________________/           /           /|
          (  (                   /___________/ |
        .------.                 |           | |
        |::::::|)                |           |
        '------'                 |           |
 ..........................      '           '`,
    `
      .------------------.               .-===-.
      |   R O O S E V E L T            .' .---. '.
      |   ---------------|            (  (     )  )
      |                  |             '. '---' .'
      |    <b>2  0  7</b>       o=============='-===-'
      |                  |                  |#|
      |   PIANO  II      |                  |#|
      |                  |                  |#|___
      '------------------'                  |#|_#|
                                            |#| ##
                                            '-'   `,
    `
  +--------------------------------------------+
  |  BLACKWELL MOTOR WORKS         03 DEC 1937 |
  |  ----------------------------------------  |
  |  PONTE SUD                       23 : 40   |
  |                                            |
  |  S 403    S 404    S 405    S 406          |
  |  ========================================  |
  |                                            |
  |  RITIRATO DA    ${blank}                       |
  |                                            |
  |  FIRMA          ........................   |
  +--------------------------------------------+`,
    `
   .----   4  /  X  /  32   -----------.
   |                                   |
   |      [_]       [_]       [_]      |
   |                                   |
   |      [_]       [_]       [_]      |    ________
   |                                   |   / .. .. /
   |      [_]       [_]       ${n ? "<b>[_]</b>" : "[=]"}      |  /  ## ##/
   |                                   | / :#####/
   |  ..........         ${n ? "[=]" : "   "}         |/____29/
   '-----------------------------------'
         C O R S O    S E R A L E`,
    `
  .--------------------.  .--------------------.
  |  B.C.   /   HELENA :  : HELENA    /   B.C. |
  |  18 XI 32    16:05 :  : 18 XI 32     16:05 |
  |                    :  :                    |
  |   <b>B 6 1</b>            :  :            <b>B 6 1</b>   |
  |   MATRICE          :  :         RICEVUTA   |
  '--------------------'  '--------------------'
       STAZIONE                  ${n === 3 ? "?" : " "}
       1 VALIGIA

  ${n === 3 ? "RINVIO / EFFETTI PERSONALI                     <br>  <b>CIMITERO  ·  UFFICIO DEL CUSTODE</b>" : "                                             "}`,
  ][i];
}
export function shotPage(i: number, n: number) {
  const c = cuts[i];
  return `<section class="closeup"><div><small>${c.name.toUpperCase()} &nbsp; / &nbsp; 0${n + 1}</small><pre>${print(i, n)}</pre></div><blockquote>${c.lines[n]}</blockquote><footer><button data-act="next">[ E ] Avanti</button><button data-act="skip">[ SPAZIO ] Salta</button></footer></section>`;
}
