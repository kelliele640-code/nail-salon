import { Article, articleMetadata } from "@/components/Article";

export const metadata = articleMetadata("acrylic-gelx-dip");

export default function AcrylicGelxDip() {
  return (
    <Article id="acrylic-gelx-dip" related={[["Gel-X Extensions", "from $65"], ["Acrylic Full Set", "from $55"], ["Dip Powder Manicure", "$45"], ["Builder Gel Overlay", "from $50"]]}>
      <p>Enhancements add strength, length or both. Acrylic, Gel-X and dip powder can all look beautiful; they just feel different and need different upkeep.</p>
      <h2>Acrylic</h2>
      <p>Acrylic is a powder and liquid mixed into a bead and sculpted onto the nail or a tip. It&apos;s the strongest option and holds long, dramatic shapes like coffin and stiletto well. Expect a fill every two to three weeks.</p>
      <h2>Gel-X</h2>
      <p>Gel-X uses full-cover soft gel tips that are bonded to your nail and cured under a lamp. Sets are thin, light and natural-looking, and they soak off more gently than acrylic. They&apos;re a good fit for short to medium length.</p>
      <h2>Dip powder</h2>
      <p>Dip powder builds colour and strength in layers without a UV lamp. It&apos;s harder-wearing than gel polish and great on natural nails that bend or peel, but it isn&apos;t meant for much added length.</p>
      <div className="compare"><table>
        <thead><tr><th></th><th>Acrylic</th><th>Gel-X</th><th>Dip powder</th></tr></thead>
        <tbody>
          <tr><td>Best for</td><td>Long, bold shapes</td><td>Natural-looking length</td><td>Strength without length</td></tr>
          <tr><td>Feel</td><td>Hard, sturdy</td><td>Light, flexible</td><td>Firm, thin</td></tr>
          <tr><td>Upkeep</td><td>Fill every 2 to 3 weeks</td><td>New set every 3 to 4 weeks</td><td>New set every 3 weeks</td></tr>
          <tr><td>Starting price</td><td>$55</td><td>$65</td><td>$45</td></tr>
        </tbody>
      </table></div>
      <h2>Still not sure?</h2>
      <p>Tell us how you use your hands and how long you want your nails, and your technician will recommend one. If you&apos;re coming in with a set from another salon, add a removal so we have enough time.</p>
      <div className="callout"><b>Fill or full set?</b><p>Book a fill if your set is two to three weeks old and intact. If several nails have lifted, book a new full set.</p></div>
    </Article>
  );
}
