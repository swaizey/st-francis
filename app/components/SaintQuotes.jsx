import Image from "next/image";
import styles from "./SaintQuotes.module.css";


const quotes = [

  {
    saint: "St. Francis of Assisi",
    quote:
      "Preach the Gospel at all times. When necessary, use words.",
    image:"/quoateimg.png"
  },


  {
    saint: "St. Augustine",
    quote:
      "You have made us for Yourself, O Lord, and our hearts are restless until they rest in You.",
    image:"/quoateimg.png"
  },


  {
    saint: "St. Teresa of Calcutta",
    quote:
      "Not all of us can do great things. But we can do small things with great love.",
    image:"/quoateimg.png"
  },


  {
    saint: "St. John Paul II",
    quote:
      "Do not be afraid. Open wide the doors for Christ.",
    image:"/quoateimg.png"
  },


  {
    saint: "St. Benedict",
    quote:
      "Listen carefully, my son, to the master's instructions and attend to them with the ear of your heart.",
    image:"/quoateimg.png"
  },

];


const SaintQuotes = () => {


  return (

    <section className={styles.section}>


      <div className={styles.heading}>

        <p>
          WORDS OF WISDOM
        </p>

        <h2>
          Voices of the Saints
        </h2>

      </div>




      <div className={styles.slider}>


        <div className={styles.track}>


          {[...quotes, ...quotes].map((item,index)=>(


            <div 
              className={styles.card}
              key={index}
            >

              <div className={styles.mark}>
                "
              </div>


              <p className={styles.quote}>
                {item.quote}
              </p>


              <h3>
                {item.saint}
              </h3>

            <div className={styles.saintImage}>

  <Image
    src={item.image}
    alt={item.saint}
    width={100}
    height={100}
  />

</div>
            </div>


          ))}


        </div>


      </div>


    </section>

  );

};


export default SaintQuotes;