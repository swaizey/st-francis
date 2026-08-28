import Link from "next/link";
import styles from "./Hero.module.css";

const Hero = () => {
  return (
    <section className={styles.hero}>

      <div className={styles.overlay}></div>


      <div className={styles.content}>

        <p className={styles.subtitle}>
          ST. FRANCIS OF ASSISI PARISH
        </p>


        <h1 className={styles.title}>
          A Community
          <br />
          Rooted in Faith.
        </h1>


        <p className={styles.description}>
          Welcome to St. Francis Ideal Parish, a family of believers
          united in Christ, serving God and one another through faith,
          love, and fellowship.
        </p>



        <div className={styles.buttons}>

          <Link 
            href="/about"
            className={styles.primary}
          >
            Learn More
          </Link>


          <Link 
            href="/parish-hours"
            className={styles.secondary}
          >
            Visiting Hours
          </Link>

        </div>


      </div>

    </section>
  );
};


export default Hero;