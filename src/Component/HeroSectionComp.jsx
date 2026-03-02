import { Button } from "flowbite-react";
import Mosque from "../assets/homepage/Mosque.jpg";
import kaligrafi from "../assets/homepage/kaligrafi.png";
import { HiUserCircle } from "react-icons/hi";

export default function HeroSectionComp() {
  return (
    <>
      <div className="herosection">
        <img
          src={Mosque}
          style={{ height: "750px", width: "100%" }}
          alt="Hero section bg "
        />
        <div
          className="flex justify-center"
          style={{ position: "relative", top: "-510px" }}
        >
          <div style={{ alignItems: "center" }}>
            <img
              src={kaligrafi}
              alt=""
              style={{ height: "70px", paddingLeft: "200px" }}
            />
            <p
              className="text-3xl text-white text-center"
              style={{ fontFamily: "cardo , serif" }}
            >
              in the name of <span className="font-bold">"Allah"</span>
            </p>
            <p
              className="text-5xl text-white text-center font-bold"
              style={{ fontFamily: "cardo , serif" }}
            >
              Come to the night straight path
            </p>
            
            <div className="flex justify-center mt-5">
            <Button color="alternative" outline style={{border: "1px  solid white", color : "white" , borderRadius : "50px"}}>
              <HiUserCircle className="me-2 h-4 w-4" />
              Learn More
            </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
