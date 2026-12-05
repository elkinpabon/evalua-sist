import './style.css';
export const metadata={title:'EducaSist | Cuaderno de práctica',description:'Tu banco de preguntas y simulador de fin de carrera.',robots:{index:false,follow:false}};
export const viewport={width:'device-width',initialScale:1,themeColor:'#24489b'};
export default function Layout({children}) { return <html lang="es"><body>{children}</body></html>; }
