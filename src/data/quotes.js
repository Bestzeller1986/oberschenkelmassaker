/* Sprüche und Dialoge. Schlüssel werden von der Spiellogik ausgelöst. */
(function (OM) {
  const Q = OM.QUOTES = {
    start1: ['Früher hätte ich das in fünf Minuten geschafft.', 'Runter von meinem Gehweg!'],
    start2: ['Hinterhof. Hier hab ich 1995 mein Mofa verloren.', 'Riecht nach Ärger. Und Biomüll.'],
    start3: ['Mein altes Studio. Der Schweiß ist noch derselbe.', 'Mitgliedskarte? Ich BIN die Karte.'],
    start4: ['Es regnet gleich. Mein linkes Knie lügt nie.', 'Nachts tut alles doppelt weh.'],
    start5: ['Fünf Stockwerke. Ohne Aufzug. Dafür büßt einer.', 'Oben angekommen. Jetzt nur kurz umfallen.'],
    hit: ['Das gibt einen blauen Oberschenkel!', 'Einmal Oberschenkel, bitte!', 'Das war erst das Aufwärmen!', 'Mit Gruß vom Kniegelenk!', 'Zack, Wadenwickel!', 'Da brauchst du Franzbranntwein!'],
    thigh: ['Jetzt gibt\'s Fleischbeschau!', 'Einmal Oberschenkel, bitte!', 'Das gibt einen blauen Oberschenkel!', 'Zum Mitnehmen oder hier essen?', 'Schenkelklopfer!', 'Morgen gehst du die Treppe rückwärts!'],
    // Running Gag: Micha hat Matzes Tritte schon mehrmals abbekommen. Der erste Spruch kommt am häufigsten.
    michaRuf: ['Ihr stellt euch ja an wie der Micha!'], michaRuf1: ['Du stellst dich ja an wie der Micha!'],
    micha: ['Der Micha konnte fünf Tage nicht laufen!', 'Fünf Tage Sportverbot. Frag den Micha!', 'Hahaha! Genau so hat der Micha auch geguckt!'],
    michaSpaet: ['Fünf Tage kein Missionar! Frag den Micha!', 'Beim Micha musste danach die Chefin nach oben!'], // selten
    // Matze zu Micha persönlich
    michaDu: ['Na Micha, wieder fünf Tage Pause?', 'Hahaha! Genau so hast du letztes Mal auch geguckt!', 'Oben Schrank, unten Aua!', 'Micha! Du stellst dich ja an wie der Micha!'], michaDuSpaet: ['Fünf Tage kein Missionar, Micha!', 'Sag der Chefin, sie muss wieder nach oben!'],
    // Micha selbst
    breit: ['Ich muss schräg durch die Tür, wegen meiner Schultern!', 'Platz da, hier kommt mein Kreuz!'], pump: ['Krass, wie breit ich geworden bin!', 'Schau dir meinen Bizeps an!', 'Dreimal die Woche pumpen, Bruder!', 'Ich muss schräg durch die Tür, wegen meiner Schultern!'],
    schenkel: ['Nicht schon wieder der Oberschenkel, Matze!', 'Aua! Matze! Ich hab morgen Training!', 'Das sind wieder fünf Tage, Matze!'], schenkelX: ['Nicht schon wieder der Oberschenkel!', 'Aua! Ich hab morgen Training!', 'Und morgen ist Beintag!'],
    'micha:start1': ['Ich bin breiter als der Gehweg!', 'Matze hat heute frei. Ich mach das.'], 'micha:start2': ['Passt mein Kreuz überhaupt in den Hinterhof?'], 'micha:start3': ['Mein Wohnzimmer! Wer hat meine Hantel?'], 'micha:start4': ['Nachts wächst der Muskel.', 'Es regnet. Gut, dass ich kein Shirt hab.'], 'micha:start5': ['Fünf Stockwerke? Und morgen ist Beintag!'],
    'micha:hit': ['Schau dir meinen Bizeps an!', 'Das war nur der Aufwärmsatz!', 'Noch eine Wiederholung?', 'Dreimal die Woche, Bruder!'], 'micha:thigh': ['Den hab ich vom Matze!', 'Jetzt weißt du, wie sich das anfühlt!'], 'micha:rage': ['ICH! BIN! BREIT!', 'Booster kickt!'], 'micha:knee': ['Den hab ich vom Matze!'],
    'micha:back': ['Autsch. Falsch abgelegt.', 'Das war kein sauberer Satz.'], 'micha:ache': ['Kurz Satzpause!', 'Uff. Wo ist mein Shake?'], 'micha:sprint': ['Cardio! Mein größter Feind!', 'Ich pumpe, ich laufe nicht!'], 'micha:fall': ['Zu breit für das Loch. Eigentlich.', 'Das war Absicht. Fast.'], 'micha:hexe': ['Muskelkater! Überall!'],
    'micha:win': ['Krass, wie breit ich geworden bin!', 'Und jetzt ein Eiweißshake!', 'Schau dir meinen Bizeps an!'], 'micha:idle': ['Dreimal die Woche pumpen, Bruder!', 'Pause. Der Muskel wächst in der Ruhe.', 'Ich muss schräg durch die Tür, wegen meiner Schultern!'], 'micha:low': ['Ich humpel nicht. Ich hab Style.', 'Zieht ein bisschen im Oberschenkel.'], 'micha:revive': ['Noch eine Wiederholung!', 'Unkraut vergeht nicht. Kreuz auch nicht.'], 'micha:pitkill': ['Und tschüss!', 'Zu schmal zum Festhalten!'],
    // Koop
    antwort: ['Ich steh direkt neben dir, Matze!', 'Hey! Das hab ich gehört!', 'Sehr witzig, Matze.', 'Das waren höchstens vier Tage!'],
    down: ['Micha! Hilf mir mal hoch!', 'Ich lieg hier nur kurz. Hilf mir!', 'Kann mich wer aufheben?'], 'micha:down': ['Matze! Zieh mich hoch!', 'Hilf mir auf! Ich wieg halt was!', 'Das ist der Oberschenkel! Hilf mir!'],
    helped: ['Hoch mit dir, Micha! Hahaha!', 'Fünf Tage liegen ist heute nicht drin!', 'Puh. Du bist ja wirklich schwer geworden.'], 'micha:helped': ['Eine Wiederholung Matze heben. Easy.', 'Hoch mit dir, alter Mann!', 'Kreuzheben mit Matze. Läuft.'],
    rage: ['ICH! BIN! NICHT! ALT!', 'Rente? Mit 46? NIEMALS!', 'Doppelter Espresso, doppelter Ärger!'],
    knee: ['Knie an Großhirn!', 'Das Knie hat noch Garantie!', 'Orthopäden hassen diesen Trick!'],
    double: ['Doppelt hält besser!', 'Links! Rechts! Rundherum!', 'Zwei Beine, zwei Meinungen!'],
    back: ['Autsch. Rücken ist doch nicht egal.', 'Das war eine schlechte Idee.', 'Ich spür meine Beine nicht. Ah, doch.', 'Kann mich wer aufheben?', 'Bandscheibe sagt: Gute Nacht.'],
    ache: ['Früher ging das noch schneller!', 'Uff. Kurz den Rücken einrenken.', 'Warte, ich muss kurz meine Knie sortieren.', 'Kombo super. Kreuz kaputt.'],
    sprint: ['Ich brauch kurz Sauerstoff!', 'Seitenstechen! Klassiker!', 'Wer hat die Straße so lang gemacht?'],
    fall: ['Das Knie war\'s!', 'Die Brille! Ich brauch die Brille!', 'Das war Absicht. Fast.'],
    hexe: ['HEXENSCHUSS! Keiner bewegt sich!', 'Zefix, das Kreuz!', 'Ich brauch Magnesium. Oder einen Kran.'],
    win: ['Und jetzt erst mal Wärmepflaster.', 'Mit 46 fängt der Spaß erst an!', 'Ich bin nicht alt, ich bin erfahren!', 'Oberschenkel eins, Rest der Welt null!'],
    idle: ['Ich steh hier nur wegen der Knie.', 'Pause ist auch Training.', 'Mit 46 fängt der Spaß erst an!'],
    low: ['Das zieht jetzt aber schon ein bisschen.', 'Wo ist mein Wärmekissen?'],
    pitkill: ['Und tschüss!', 'Tiefbau, meine Spezialität.'],
    revive: ['Nochmal von vorn. Kenn ich vom Aufstehen.', 'So schnell geht Matze nicht in Rente!'],
    pflaster: ['Ahhh, Wärme!', 'Klebt. Wirkt.'], brezel: ['Butter wär schön gewesen.', 'Kohlenhydrate, meine alten Freunde!'], espresso: ['Jetzt bin ich wach!', 'Doppelt. Schwarz. Gefährlich.'], magnesium: ['Krampf lass nach!'], knie: ['Eine goldene Kniescheibe! Passt sogar!', 'Ersatzteile kann man immer brauchen.'],
    shout: ['Nicht schon wieder dieser Oberschenkel!'], shout2: ['Das ist UNSER Hinterhof, Opa!'], shout3: ['Ü46-Kurs ist erst am Mittwoch, Opa!'],
    trip: ['Wer stellt denn hier eine Mülltonne hiiiin?!'], fear: ['Der Matze! Rette sich, wer Beine hat!'], call: ['Jungs! JUNGS!', 'Holt Verstärkung!'],
    limp: ['Mein Schenkel ist BLAU!', 'Ich spür das Bein bis in die Zähne!', 'Mama, er hat\'s wieder getan!', 'Jetzt weiß ich, wie\'s dem Micha ging!'],
    ehurt: ['Aua!', 'Uff!', 'Nicht da!', 'Autsch!', 'Mein Bein!', 'Unfair!'],
    baron: ['Mein Bordstein! MEIN BORDSTEIN!'], toni: ['Dich sortier ich in den Restmüll!'], siggi: ['Deckung hoch, Matthias!'], arthrose: ['Der Nächste, bitte!'], quad1: ['Niemand schlägt meine Quadrizepse.'], quad2: ['Du hast meinen Anzug ruiniert!'], quad3: ['JETZT WIRD GESTAMPFT!'],
    duelwin: ['Mit 46 fängt der Spaß erst an!', 'War das alles?', 'Der Nächste, bitte!', 'Kühlpacks gibt\'s an der Theke.', 'Fünf Tage Sportverbot. Frag den Micha!']
  };
  // Wortwechsel vor Matze gegen Micha: [Matze oder Micha, Text]
  OM.TALK = [
    [['micha', 'Krass, wie breit ich geworden bin! Schau dir meinen Bizeps an!'], ['matze', 'Schön. Und was macht der Oberschenkel?']],
    [['matze', 'Micha! Na, kannst du wieder laufen?'], ['micha', 'Dreimal die Woche pumpen, Bruder! Heute bist DU dran!']],
    [['micha', 'Ich musste schräg durch die Tür, wegen meiner Schultern!'], ['matze', 'Raus trägt man dich dann quer. Hahaha!']]
  ];
  // Dialoge vor den Bosskämpfen: [Sprecher, Text]
  OM.DIALOG = {
    baron: [['b', 'Stehen bleiben! Dieser Gehweg gehört jetzt mir. Inklusive Bordstein.'], ['m', 'Junge, ich hab schon auf diesen Gehweg geblutet, da warst du noch Quark im Schaufenster.'], ['b', 'Und was willst du machen, Opa?'], ['m', 'Einmal Oberschenkel. Zum Mitnehmen.']],
    toni: [['b', 'Ich bin Tonnen-Toni. Ich bringe den Müll raus. Heute bist du dran.'], ['m', 'Du riechst, als hättest du\'s selber schon vergessen.'], ['b', 'Das ist der Biomüll!'], ['m', 'Genau. Getrennt wird hier trotzdem. Und zwar dein Knie vom Rest.']],
    siggi: [['b', 'Matthias! Dreißig Jahre Training und immer noch die Deckung unten!'], ['m', 'Siggi? Du trainierst jetzt DIE?'], ['b', 'Die zahlen pünktlich. Zeig mir, was dein Schenkel noch taugt!'], ['m', 'Tut mir leid, Trainer. Das wird jetzt Physiotherapie.']],
    arthrose: [['b', 'Ah, Herr Matze. Ihre Knie haben einen Termin bei mir.'], ['m', 'Ich hab keinen Überweisungsschein.'], ['b', 'Brauchen Sie nicht. Ich bin die Überweisung! Muahaha!'], ['m', 'Kassenpatient schlägt Privatpraxis. Pass auf.']],
    quad: [['b', 'Du kommst zu mir, am Tag meiner Dachterrassen-Einweihung, und bittest um Respekt?'], ['m', 'Ich bitte um gar nichts. Ich wohne hier. Im dritten Stock. Du parkst auf meinem Platz.'], ['b', 'Ich mache dir ein Angebot, das dein Oberschenkel nicht ablehnen kann.'], ['m', 'Zwei Beine. Keine Gnade. Und danach trägst du meinen Einkauf hoch.']]
  };
  OM.STORY = [
    { look: 'matze_robe', pose: ['idle', 0], theme: 'strasse', t: 'Das ist Matze. 46 Jahre alt. Ein ganz normaler Typ. Sagt er.' },
    { look: 'matze', pose: ['thigh', 7], theme: 'studio', t: 'Aber im Studio nannten sie ihn nur: das Massaker. Wegen der Oberschenkel.' },
    { look: 'schlaeger', look2: 'protz', pose: ['taunt', 2], theme: 'strasse', t: 'Dann kamen sie. In die Ludwigsburger Straße 11. Vor SEIN grünes Haus.' },
    { look: 'matze', pose: ['win', 8], theme: 'finale', t: 'Matze zog die Handschuhe an. Und die Kniebandage. Zwei Beine. Keine Gnade.' }
  ];
  OM.WORDS = ['ZACK!', 'BÄM!', 'WUMMS!', 'KLATSCH!', 'PATSCH!', 'KRACH!', 'BOING!', 'AUTSCH!', 'KNACKS!'];
  /** Zufälliger Spruch zu einem Anlass; hat die Figur eigene Sprüche dafür, gelten die. */
  OM.quote = (() => { const last = {}; return (k, who) => { if (who && Q[who + ':' + k]) k = who + ':' + k; const a = Q[k]; if (!a) return ''; let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === last[k]) i = (i + 1) % a.length; last[k] = i; return a[i]; }; })();
})(globalThis.OM);
