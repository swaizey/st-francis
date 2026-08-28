import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock
} from "lucide-react";


import {
  FaFacebookF,
  FaInstagram,
  FaYoutube
} from "react-icons/fa";
import styles from "./Footer.module.css";


const Footer = () => {


  return (

    <footer className={styles.footer}>


      <div className={styles.container}>


        {/* Parish Identity */}

        <div className={styles.brand}>


          <Image
            src="/logo.png"
            alt="St Francis Parish"
            width={90}
            height={90}
          />


          <h2>
            St. Francis
            <br/>
            Ideal Parish
          </h2>


          <p>
            A welcoming Catholic community
            growing in faith, love and service.
          </p>


        </div>




        {/* Navigation */}

        <div className={styles.column}>


          <h3>
            Parish
          </h3>


          <Link href="/">
            Home
          </Link>

          <Link href="/about">
            About Us
          </Link>

          <Link href="/events">
            Events
          </Link>

          <Link href="/societies">
            Societies
          </Link>

          <Link href="/support">
            Support
          </Link>


        </div>





        {/* Services */}

        <div className={styles.column}>


          <h3>
            Services
          </h3>


          <Link href="#">
            Holy Mass
          </Link>

          <Link href="#">
            Baptism
          </Link>

          <Link href="#">
            Marriage
          </Link>

          <Link href="#">
            Parish Library
          </Link>

          <Link href="#">
            Donations
          </Link>


        </div>





        {/* Contact */}

        <div className={styles.column}>


          <h3>
            Contact
          </h3>


          <p>
            <MapPin/>
            Parish Address
          </p>


          <p>
            <Phone/>
            +234 000 000 0000
          </p>


          <p>
            <Mail/>
            parish@email.com
          </p>


          <p>
            <Clock/>
            Mass: Sundays 8:00 AM
          </p>


        </div>



      </div>





      {/* Bottom */}

      <div className={styles.bottom}>


        <p>
          © {new Date().getFullYear()} St. Francis Ideal Parish.
          All rights reserved.
        </p>


<div className={styles.social}>

  <FaFacebookF/>

  <FaInstagram/>

  <FaYoutube/>

</div>


      </div>



    </footer>

  );

};


export default Footer;