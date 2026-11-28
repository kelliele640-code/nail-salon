import { Article, articleMetadata } from "@/components/Article";

export const metadata = articleMetadata("gel-vs-polish");

export default function GelVsPolish() {
  return (
    <Article id="gel-vs-polish" related={[["Classic Manicure", "$25"], ["Gel Manicure", "$40"], ["Gel Removal", "$10"], ["Gel Pedicure", "$50"]]}>
      <p>It&apos;s the question we hear most at the front desk. Both are good choices. The right one depends on how long you want your colour to last, and how often you like to change it.</p>
      <h2>Regular polish</h2>
      <p>Regular polish is painted on and air-dries. It&apos;s the quickest option, it costs less, and you can take it off at home with remover whenever you want a new colour.</p>
      <p>The trade-off is wear. Most people see small chips within four to seven days, especially if they type a lot or wash dishes by hand.</p>
      <h2>Gel polish</h2>
      <p>Gel is painted on in thin layers and cured under an LED lamp after each coat. It&apos;s dry the moment you leave, so there&apos;s no waiting or smudging, and it keeps its shine for two to three weeks.</p>
      <p>Gel needs a proper soak-off to remove. Peeling it off yourself pulls away layers of your natural nail, so book a gel removal when you&apos;re ready for a change.</p>
      <div className="compare"><table>
        <thead><tr><th></th><th>Regular polish</th><th>Gel</th></tr></thead>
        <tbody>
          <tr><td>Lasts</td><td>4 to 7 days</td><td>2 to 3 weeks</td></tr>
          <tr><td>Drying time</td><td>15 to 30 minutes</td><td>Dry when you leave</td></tr>
          <tr><td>Removal</td><td>Polish remover at home</td><td>Soak-off at the salon</td></tr>
          <tr><td>Manicure price</td><td>$25</td><td>$40</td></tr>
        </tbody>
      </table></div>
      <h2>Which one should you book?</h2>
      <ul>
        <li><strong>Book regular polish</strong> if you like changing colour every week, or you want a quick, low-cost tidy-up.</li>
        <li><strong>Book gel</strong> for holidays, events, or any time you don&apos;t want to think about your nails for a couple of weeks.</li>
        <li><strong>Book gel on your toes</strong> if you&apos;re heading somewhere warm. A gel pedicure easily lasts a month.</li>
      </ul>
      <div className="callout"><b>Coming in with old gel?</b><p>Add a gel removal to your booking so we set aside enough time.</p></div>
    </Article>
  );
}
