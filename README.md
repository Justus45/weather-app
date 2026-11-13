Sääsovellus

Sovelluksen toteutus

Toteutettu reactilla (vite), käyttäen hookeja esim. userstate. Ulko asuun en tässä projektissa käyttänyt valmiita css-frameworkkeja vaan css on tehty perinteisellä tyylillä. Värimaailma on tehty käyttäen linear-gradienttia luomaan visuaalisesti hienomman. Itse en niitä yleensä hirveästi tykkää käyttää, mutta menkööt tämä poikkeuksena.

Käyttäjän vuorovaikutus

Käyttäjä kirjoittaa hakukenttään kaupungin nimen ja lähettää hae-painikkeella lomakkeen tiedot. Käyttäjälle kerrotaan dynaamisesti, että sovellus hakee parhaillaan tietoja sään tilasta. Sovelluksessa on virheenkäsittely, minkä ansiosta sovellus ilmoittaa mahdollisista virheistä, jos kaupunkia ei vaikka löydy. Kun haku onnistuu sovellus tulostaa näytölle paneelin, missä on kyseisen kaupungin nykyisen lämpötilan, tuulitiedot, tekstiksi muunnetun säätilan sekä visuaalisen 3 päivän ennustekorttirivistön maksimi- ja minimilämpötiloineen. Sovelluksessa on otettu huomioon responsiivisuus, mikä tarjoaa käyttäjälle hyvän kokemuksen kaikilla laitteilla,

Linkitys oppimistavoitteisiin

Reaktiivinen käyttöliittymä on rakenettu reactilla. Usestate ohjaa komponentin muutoksia dynaamisesti. Sovellus tekee asynkronisia HTTP-pyyntöjä koodeilla: Async/await ja fetch. useEffect suoritetaan komponentin latautuessa, jolla vältetään tyhjä sivu sovelluksen avautuessa.

Sovellus käyttää kahta eri ulkoista rajapintaa, linkit niihin:

Käytetään kaupunkien koordinaattien löytämiseen:
https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fi&format=json

Käytetään säätietojen löytämiseen:
https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto

Tehty kattava virheen käsittely: try, catch, finally.

Versionhallinta

Githubiin on tehty säännöllisesti committeja projektin aikana, jotka löytyvät historiasta
<img width="3839" height="1969" alt="Näyttökuva 2026-11-13 125326" src="https://github.com/user-attachments/assets/d1e9567c-c025-4b2d-95ad-33aa77fe86b0" />
