import styles from "./ContentSkeleton.module.css";

export type ContentSkeletonVariant = "row" | "rows" | "cards" | "results" | "form" | "article" | "thread" | "map";

function Shape({ className = "" }: { className?: string }) {
  return <span className={`${styles.shape} ${className}`} />;
}

function Lines() {
  return <div className={styles.lines}><Shape className={styles.line}/><Shape className={styles.short}/></div>;
}

export function SkeletonNavigation() {
  return <div className={styles.navigation} aria-hidden="true">
    <Shape className={styles.navBrand}/>
    {[0, 1, 2, 3, 4].map(item => <Shape key={item} className={styles.navItem}/>)}
  </div>;
}

export default function ContentSkeleton({ variant, heading = true, label }: {
  variant: ContentSkeletonVariant;
  heading?: boolean;
  label?: string;
}) {
  return <div data-loading-layout={variant}>
    {label && <span className="sr-only" role="status">{label}</span>}
    <div className={variant === "map" ? `${styles.content} ${styles.map}` : styles.content} aria-hidden="true">
      {heading && <div className={styles.heading}><Shape className={styles.title}/><Shape className={styles.short}/></div>}
      {(variant === "row" || variant === "rows") && <>
        {heading && <Shape className={styles.control}/>}
        {(variant === "rows" ? [0, 1, 2, 3] : [0]).map(item => <div key={item} className={styles.row}><Lines/><Shape className={styles.rowEnd}/></div>)}
      </>}
      {variant === "cards" && <div className={styles.grid}>
        {[0, 1, 2, 3].map(item => <div key={item} className={styles.card}><Shape className={styles.media}/><Lines/></div>)}
      </div>}
      {variant === "results" && <div className="discovery-product-results">
        {[0, 1, 2, 3].map(item => <div key={item} className={styles.result}><Shape className={styles.resultImage}/><Lines/></div>)}
      </div>}
      {variant === "form" && <div className={styles.fields}>
        {[0, 1, 2, 3].map(item => <div key={item} className={styles.field}><Shape className={styles.short}/><Shape className={styles.control}/></div>)}
        <Shape className={styles.action}/>
      </div>}
      {variant === "article" && <div className={styles.articleBody}>
        {[0, 1, 2].map(item => <div key={item}><Shape className={styles.sectionTitle}/><Lines/></div>)}
      </div>}
      {variant === "thread" && <div className={styles.threadBody}>
        {[0, 1, 2].map(item => <div key={item} className={styles.message}><Lines/></div>)}
        <Shape className={styles.control}/>
      </div>}
      {variant === "map" && <div className={styles.mapShapes}><Lines/></div>}
    </div>
  </div>;
}
