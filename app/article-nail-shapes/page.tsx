import { Article, articleMetadata } from "@/components/Article";

export const metadata = articleMetadata("nail-shapes");

export default function NailShapes() {
  return (
    <Article id="nail-shapes" related={[["Classic Manicure", "$25"], ["Gel-X Extensions", "from $65"], ["Acrylic Full Set", "from $55"], ["Custom Design", "from $20"]]}>
      <p>Colour gets the attention, but shape is what people notice first. It changes how long your fingers look and how well your nails hold up day to day.</p>
      <div className="shape-grid">
        {["Square", "Squoval", "Oval", "Almond", "Coffin"].map((s) => (
          <figure key={s}><span className={"nail " + s.toLowerCase()} /><figcaption>{s}</figcaption></figure>
        ))}
      </div>
      <h2>Everyday shapes</h2>
      <ul>
        <li><strong>Square</strong> has a straight tip and sharp corners. It looks clean and modern on short nails and suits French tips well.</li>
        <li><strong>Squoval</strong> is square with softened corners. It&apos;s the most practical shape and the least likely to snag.</li>
        <li><strong>Oval</strong> follows the curve of your cuticle. It makes fingers look longer and works on any length.</li>
      </ul>
      <h2>Statement shapes</h2>
      <ul>
        <li><strong>Almond</strong> tapers to a soft point. It&apos;s elegant and lengthening, and holds up best with Gel-X or acrylic.</li>
        <li><strong>Coffin</strong> is long and tapered with a flat tip. It shows off ombré and art, but needs the strength of an enhancement.</li>
        <li><strong>Stiletto</strong> comes to a sharp point. It&apos;s the boldest shape and best left to acrylic.</li>
      </ul>
      <h2>How to choose</h2>
      <p>If you type all day or work with your hands, keep to squoval or short oval. If you want length, almond is the most forgiving. Not sure? Ask your technician to shape one nail first so you can see it before committing.</p>
      <div className="callout"><b>Try it with a shade</b><p>Pair your shape with a colour from the shade picker and add both to your booking notes.</p></div>
    </Article>
  );
}
