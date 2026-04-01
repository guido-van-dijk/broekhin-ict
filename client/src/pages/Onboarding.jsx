export default function Onboarding() {
  return (
    <div className="page onboarding">
      <h1>Welkom - Handleiding</h1>
      <p className="subtitle">Deze handleiding helpt je op weg met het systeem. Volg de stappen hieronder.</p>

      <div className="onboarding-steps">
        <section className="onboarding-step">
          <div className="step-number">1</div>
          <div className="step-content">
            <h2>Wachtwoord wijzigen</h2>
            <p>
              Het standaard wachtwoord is <code>admin123</code>. Wijzig dit zo snel mogelijk.
            </p>
            <ol>
              <li>Ga naar <strong>Instellingen</strong> in het menu bovenaan</li>
              <li>Vul je huidige wachtwoord in (<code>admin123</code>)</li>
              <li>Kies een nieuw wachtwoord (minimaal 6 tekens)</li>
              <li>Bevestig het nieuwe wachtwoord en klik op <strong>Wachtwoord Wijzigen</strong></li>
            </ol>
          </div>
        </section>

        <section className="onboarding-step">
          <div className="step-number">2</div>
          <div className="step-content">
            <h2>App-naam aanpassen</h2>
            <p>
              De naam van de applicatie staat standaard op "Broekhin ICT". Je kunt dit aanpassen.
            </p>
            <ol>
              <li>Ga naar <strong>Instellingen</strong></li>
              <li>Wijzig de naam bij <strong>App-naam</strong></li>
              <li>Klik op <strong>Opslaan</strong></li>
            </ol>
            <p>De naam wordt overal bijgewerkt: in de header, het admin-menu en de loginpagina.</p>
          </div>
        </section>

        <section className="onboarding-step">
          <div className="step-number">3</div>
          <div className="step-content">
            <h2>ICT Resources toevoegen</h2>
            <p>
              Voordat docenten kunnen reserveren, moeten de beschikbare ICT-middelen worden toegevoegd.
            </p>
            <ol>
              <li>Ga naar <strong>Resources</strong> in het menu</li>
              <li>Vul een <strong>naam</strong> in (bijv. "Laptopkar 1")</li>
              <li>Kies een <strong>type</strong> (Laptopkar, Beamer, Computerruimte, Tablet, of Overig)</li>
              <li>Voeg optioneel een <strong>beschrijving</strong> toe (bijv. "Etage 2, lokaal 204")</li>
              <li>Klik op <strong>Toevoegen</strong></li>
            </ol>
            <div className="tip">
              <strong>Tip:</strong> Je kunt resources later bewerken of tijdelijk deactiveren via de knoppen in de tabel.
            </div>
          </div>
        </section>

        <section className="onboarding-step">
          <div className="step-number">4</div>
          <div className="step-content">
            <h2>Formulieren aanmaken (optioneel)</h2>
            <p>
              Naast reserveringen kun je ook eigen formulieren aanmaken voor andere doeleinden
              (bijv. softwareaanvragen, storingen melden, etc.).
            </p>
            <ol>
              <li>Ga naar <strong>Formulieren</strong> in het menu</li>
              <li>Vul een <strong>titel</strong> en optioneel een <strong>beschrijving</strong> in</li>
              <li>Klik op <strong>+ Veld Toevoegen</strong> om velden toe te voegen</li>
              <li>Kies per veld een type:
                <ul>
                  <li><strong>Tekstveld</strong> - voor korte tekst (naam, onderwerp)</li>
                  <li><strong>Tekstvak</strong> - voor langere tekst (beschrijving, toelichting)</li>
                  <li><strong>Nummer</strong> - voor getallen (aantal, nummer)</li>
                  <li><strong>E-mail</strong> - voor e-mailadressen</li>
                  <li><strong>Datum / Tijd</strong> - voor datum- en tijdselectie</li>
                  <li><strong>Dropdown</strong> - keuzelijst (voer opties in, komma-gescheiden)</li>
                  <li><strong>Checkbox</strong> - voor ja/nee vragen</li>
                </ul>
              </li>
              <li>Vink <strong>Verplicht veld</strong> aan waar nodig</li>
              <li>Klik op <strong>Aanmaken</strong></li>
            </ol>
            <div className="tip">
              <strong>Tip:</strong> Het formulier is direct beschikbaar voor eindgebruikers via de "Formulieren" pagina.
            </div>
          </div>
        </section>

        <section className="onboarding-step">
          <div className="step-number">5</div>
          <div className="step-content">
            <h2>Delen met docenten</h2>
            <p>
              Deel de volgende links met de docenten:
            </p>
            <ul>
              <li><strong>Reserveren:</strong> <code>http://[server-adres]:3001/</code></li>
              <li><strong>Formulieren:</strong> <code>http://[server-adres]:3001/formulieren</code></li>
            </ul>
            <p>Docenten hoeven <strong>niet</strong> in te loggen om te reserveren of formulieren in te vullen.</p>
          </div>
        </section>

        <section className="onboarding-step">
          <div className="step-number">6</div>
          <div className="step-content">
            <h2>Reserveringen beheren</h2>
            <p>
              Via <strong>Reserveringen</strong> in het menu kun je alle reserveringen inzien.
            </p>
            <ul>
              <li>Filter op <strong>datum</strong>, <strong>resource</strong> of <strong>status</strong></li>
              <li>Reserveringen <strong>annuleren</strong> of <strong>herbevestigen</strong></li>
              <li>Reserveringen <strong>verwijderen</strong> indien nodig</li>
            </ul>
          </div>
        </section>

        <section className="onboarding-step">
          <div className="step-number">7</div>
          <div className="step-content">
            <h2>Rapportages en export</h2>
            <p>
              Via <strong>Rapportages</strong> kun je overzichten genereren en exporteren.
            </p>
            <ol>
              <li>Kies het tabblad: <strong>Reserveringen</strong> of <strong>Formulier Inzendingen</strong></li>
              <li>Stel filters in (datum, resource, type, formulier)</li>
              <li>Klik op <strong>Genereren</strong></li>
              <li>Bekijk de resultaten in de tabel</li>
              <li>Exporteer via <strong>Exporteer CSV</strong> of <strong>Exporteer Excel</strong></li>
            </ol>
            <div className="tip">
              <strong>Tip:</strong> CSV-bestanden kun je openen in Excel, Google Sheets of andere spreadsheet-programma's.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
