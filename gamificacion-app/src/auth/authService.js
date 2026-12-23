import {
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";

import { auth } from "../firebase/firebaseConfig";

const provider = new GoogleAuthProvider();

export const loginWithGoogle = () => {
  return signInWithPopup(auth, provider);
};
