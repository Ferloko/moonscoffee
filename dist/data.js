export const categories={"cafe": "Café caliente", "frio": "Café frío", "frappe": "Frappés", "matcha": "Matcha", "te": "Té y chocolate", "batidos": "Batidos", "frescas": "Refrescos y jugos", "dulces": "Panadería", "postres": "Postres", "snacks": "Snacks", "salados": "Salados", "gatos": "Para gatos"}
export const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
export const products=[
 {
  "refs": [
   5932
  ],
  "name": "Marshmallow Dream Bar",
  "cat": "snacks",
  "img": "snack0",
  "desc": "Barra dulce de malvaviscos.",
  "note": ""
 },
 {
  "refs": [
   5933
  ],
  "name": "Petite Vanilla Bean Scone",
  "cat": "dulces",
  "img": "bake14",
  "desc": "Scone individual de vainilla.",
  "note": ""
 },
 {
  "refs": [
   5934
  ],
  "name": "Plain Bagel",
  "cat": "salados",
  "img": "bake9",
  "desc": "Un bagel clásico.",
  "note": ""
 },
 {
  "refs": [
   5935
  ],
  "name": "Full Bagel",
  "cat": "salados",
  "img": "bake10",
  "desc": "El bagel completo de la casa.",
  "note": ""
 },
 {
  "refs": [
   5936
  ],
  "name": "Café Americano",
  "cat": "cafe",
  "img": "warm0",
  "desc": "Espresso alargado con agua caliente para una taza más ligera.",
  "note": ""
 },
 {
  "refs": [
   5937
  ],
  "name": "Iced Coffee Americano",
  "cat": "frio",
  "img": "iced0",
  "desc": "Un americano con hielo para las tardes de calor.",
  "note": ""
 },
 {
  "refs": [
   5938
  ],
  "name": "Café Latte",
  "cat": "cafe",
  "img": "warm1",
  "desc": "Café con leche y una fina capa de espuma.",
  "note": ""
 },
 {
  "refs": [
   5939
  ],
  "name": "Iced Coffee Latte",
  "cat": "frio",
  "img": "iced1",
  "desc": "Café, leche y hielo en un latte frío.",
  "note": ""
 },
 {
  "refs": [
   5940
  ],
  "name": "Café Mocha",
  "cat": "cafe",
  "img": "warm2",
  "desc": "El encuentro del café, la leche y el chocolate.",
  "note": ""
 },
 {
  "refs": [
   5941
  ],
  "name": "Iced Coffee Mocha",
  "cat": "frio",
  "img": "iced2",
  "desc": "Café y chocolate en la versión helada del mocha.",
  "note": ""
 },
 {
  "refs": [
   5942
  ],
  "name": "Cappuccino",
  "cat": "cafe",
  "img": "warm3",
  "desc": "Café con leche y una generosa capa de espuma.",
  "note": ""
 },
 {
  "refs": [
   5943
  ],
  "name": "Espresso",
  "cat": "cafe",
  "img": "warm4",
  "desc": "Corto e intenso. La base de muchos de nuestros cafés.",
  "note": ""
 },
 {
  "refs": [
   5945
  ],
  "name": "Espresso Macchiato",
  "cat": "cafe",
  "img": "warm5",
  "desc": "Un espresso con un toque de espuma de leche.",
  "note": ""
 },
 {
  "refs": [
   5946
  ],
  "name": "Caramel Macchiato",
  "cat": "cafe",
  "img": "warm6",
  "desc": "Un macchiato con el toque dulce del caramelo.",
  "note": ""
 },
 {
  "refs": [
   5947
  ],
  "name": "Iced Caramel Macchiato",
  "cat": "frio",
  "img": "iced3",
  "desc": "La versión fría del macchiato de caramelo.",
  "note": ""
 },
 {
  "refs": [
   5949
  ],
  "name": "Iced Cinnamon Dolce Latte",
  "cat": "frio",
  "img": "iced4",
  "desc": "Latte con hielo y el aroma cálido de la canela.",
  "note": ""
 },
 {
  "refs": [
   5950
  ],
  "name": "Iced White Chocolate Mocha",
  "cat": "frio",
  "img": "iced5",
  "desc": "Café con leche, chocolate blanco y hielo.",
  "note": ""
 },
 {
  "refs": [
   5951
  ],
  "name": "White Chocolate Mocha",
  "cat": "cafe",
  "img": "warm7",
  "desc": "La versión de café mocha con chocolate blanco.",
  "note": ""
 },
 {
  "refs": [
   5952
  ],
  "name": "Caramel Frappuccino® Blended Beverage",
  "cat": "frappe",
  "img": "shake0",
  "desc": "Frappé de caramelo con textura cremosa.",
  "note": ""
 },
 {
  "refs": [
   5953
  ],
  "name": "Mocha Frappuccino® Blended Beverage",
  "cat": "frappe",
  "img": "shake1",
  "desc": "Café y chocolate en un frappé de mocha.",
  "note": "Preparado con leche vegetal"
 },
 {
  "refs": [
   5954
  ],
  "name": "Iced Matcha Latte",
  "cat": "matcha",
  "img": "iced6",
  "desc": "Té matcha con leche servido sobre hielo.",
  "note": ""
 },
 {
  "refs": [
   5955
  ],
  "name": "Matcha Latte",
  "cat": "matcha",
  "img": "warm8",
  "desc": "El clásico té verde matcha con leche.",
  "note": ""
 },
 {
  "refs": [
   5956
  ],
  "name": "Hot Chocolate",
  "cat": "te",
  "img": "warm9",
  "desc": "Chocolate para tomar caliente.",
  "note": ""
 },
 {
  "refs": [
   5957
  ],
  "name": "Café Misto",
  "cat": "cafe",
  "img": "warm11",
  "desc": "Café con leche caliente a partes suaves y equilibradas.",
  "note": ""
 },
 {
  "refs": [
   5958
  ],
  "name": "Coffee Frappuccino® Blended Beverage",
  "cat": "frappe",
  "img": "shake2",
  "desc": "Todo el sabor del café en una bebida helada y batida.",
  "note": ""
 },
 {
  "refs": [
   5959
  ],
  "name": "Moon's® Cold Milk",
  "cat": "batidos",
  "img": "iced7",
  "desc": "Leche fría al estilo de Moon’s.",
  "note": ""
 },
 {
  "refs": [
   5960
  ],
  "name": "Moon's® Flat White",
  "cat": "cafe",
  "img": "warm1",
  "desc": "Café y leche de textura fina al estilo de Moon’s.",
  "note": ""
 },
 {
  "refs": [
   5961
  ],
  "name": "Moon's® Iced Flat White",
  "cat": "frio",
  "img": "iced1",
  "desc": "El flat white de la casa, servido con hielo.",
  "note": ""
 },
 {
  "refs": [
   5963
  ],
  "name": "Moon's® Mocha Cookie Crumble Frappuccino Blended Beverage",
  "cat": "frappe",
  "img": "shake3",
  "desc": "Mocha helado con trocitos de galleta.",
  "note": ""
 },
 {
  "refs": [
   5964
  ],
  "name": "Cinnamon Coffee Cake",
  "cat": "postres",
  "img": "cake0",
  "desc": "Bizcocho de canela para acompañar el café.",
  "note": ""
 },
 {
  "refs": [
   5965
  ],
  "name": "Chocolate Croissant",
  "cat": "dulces",
  "img": "horno1",
  "desc": "Croissant de chocolate.",
  "note": ""
 },
 {
  "refs": [
   5966
  ],
  "name": "Butter Croissant",
  "cat": "dulces",
  "img": "horno0",
  "desc": "Croissant de mantequilla.",
  "note": ""
 },
 {
  "refs": [
   5968
  ],
  "name": "Double Chocolate Brownie",
  "cat": "postres",
  "img": "cake1",
  "desc": "Brownie de doble chocolate.",
  "note": ""
 },
 {
  "refs": [
   5969
  ],
  "name": "Cinnamon Pull-Apart",
  "cat": "dulces",
  "img": "cake14",
  "desc": "Pan de canela para separar a trocitos.",
  "note": ""
 },
 {
  "refs": [
   5970
  ],
  "name": "All In™ Madagascar Vanilla, Honey & Almonds Bar",
  "cat": "snacks",
  "img": "snack1",
  "desc": "Barra de vainilla de Madagascar, miel y almendras.",
  "note": ""
 },
 {
  "refs": [
   5971
  ],
  "name": "Iced Banana Protein Cream Matcha",
  "cat": "matcha",
  "img": "iced13",
  "desc": "Matcha helado con crema proteica de banana.",
  "note": ""
 },
 {
  "refs": [
   5972
  ],
  "name": "Protein Matcha",
  "cat": "matcha",
  "img": "warm8",
  "desc": "Matcha en su versión con proteína.",
  "note": ""
 },
 {
  "refs": [
   5973
  ],
  "name": "Iced Sugar-Free Vanilla Protein Matcha",
  "cat": "matcha",
  "img": "iced6",
  "desc": "Matcha helado con proteína y vainilla sin azúcar.",
  "note": ""
 },
 {
  "refs": [
   5975
  ],
  "name": "Cookie Croissant Swirl",
  "cat": "dulces",
  "img": "bake11",
  "desc": "Croissant con masa de galleta.",
  "note": ""
 },
 {
  "refs": [
   5976
  ],
  "name": "Yuzu Citrus Blossom",
  "cat": "dulces",
  "img": "bake15",
  "desc": "Un bocado dulce con el toque cítrico del yuzu.",
  "note": ""
 },
 {
  "refs": [
   5977
  ],
  "name": "Dubai Chocolate Bite",
  "cat": "postres",
  "img": "cake3",
  "desc": "Un bocado inspirado en el chocolate de Dubái.",
  "note": ""
 },
 {
  "refs": [
   5978
  ],
  "name": "Berry Blondie",
  "cat": "postres",
  "img": "cake2",
  "desc": "Blondie de frutos rojos.",
  "note": ""
 },
 {
  "refs": [
   5979
  ],
  "name": "Iced Dubai Chocolate Matcha",
  "cat": "matcha",
  "img": "iced14",
  "desc": "Matcha con hielo y chocolate al estilo Dubái.",
  "note": ""
 },
 {
  "refs": [
   5980
  ],
  "name": "Iced Dubai Chocolate Mocha",
  "cat": "frio",
  "img": "iced2",
  "desc": "Una versión helada del mocha inspirada en el chocolate de Dubái.",
  "note": ""
 },
 {
  "refs": [
   5981
  ],
  "name": "Iced Banana Bread Matcha",
  "cat": "matcha",
  "img": "iced13",
  "desc": "Matcha frío inspirado en el pan de banana.",
  "note": ""
 },
 {
  "refs": [
   5982
  ],
  "name": "Iced Double Berry Matcha",
  "cat": "matcha",
  "img": "iced12",
  "desc": "Matcha helado con un toque de frutos rojos.",
  "note": ""
 },
 {
  "refs": [
   5983
  ],
  "name": "SkinnyDipped Coconut Almond Bite",
  "cat": "snacks",
  "img": "snack7",
  "desc": "Bocado de coco y almendras.",
  "note": ""
 },
 {
  "refs": [
   5984
  ],
  "name": "Horchata Frappuccino® Blended Beverage",
  "cat": "frappe",
  "img": "shake4",
  "desc": "Frappé inspirado en la horchata.",
  "note": ""
 },
 {
  "refs": [
   5985
  ],
  "name": "Vanilla Biscotti with Almonds",
  "cat": "snacks",
  "img": "snack10",
  "desc": "Biscotti de vainilla con almendras.",
  "note": ""
 },
 {
  "refs": [
   5986
  ],
  "name": "KIND - Almond Coconut Cashew Chai",
  "cat": "snacks",
  "img": "snack2",
  "desc": "Almendras, coco, anacardos y especias chai.",
  "note": ""
 },
 {
  "refs": [
   5987
  ],
  "name": "KIND® Salted Caramel & Dark Chocolate Nut Bar",
  "cat": "snacks",
  "img": "snack3",
  "desc": "Barra de frutos secos, caramelo salado y chocolate negro.",
  "note": ""
 },
 {
  "refs": [
   5988
  ],
  "name": "Ham & Swiss Croissant",
  "cat": "salados",
  "img": "horno8",
  "desc": "Croissant con jamón y queso suizo.",
  "note": ""
 },
 {
  "refs": [
   5989
  ],
  "name": "Iced Moon's® Blonde Vanilla Latte",
  "cat": "frio",
  "img": "iced10",
  "desc": "Latte frío de Moon’s con vainilla y café de tueste claro.",
  "note": ""
 },
 {
  "refs": [
   5990
  ],
  "name": "Chocolate Chip Cookie",
  "cat": "dulces",
  "img": "horno2",
  "desc": "Galleta con chips de chocolate.",
  "note": ""
 },
 {
  "refs": [
   5991
  ],
  "name": "Perfect Bar® – Dark Chocolate Chip Peanut Butter",
  "cat": "snacks",
  "img": "snack4",
  "desc": "Barra de mantequilla de maní con chips de chocolate negro.",
  "note": ""
 },
 {
  "refs": [
   5992,
   6050
  ],
  "name": "Pistachio Frappuccino® Blended Beverage",
  "cat": "frappe",
  "img": "shake5",
  "desc": "Bebida helada y batida con sabor a pistacho.",
  "note": ""
 },
 {
  "refs": [
   5993,
   6054
  ],
  "name": "Iced Pistachio Latte",
  "cat": "frio",
  "img": "iced8",
  "desc": "Un latte helado con notas de pistacho.",
  "note": ""
 },
 {
  "refs": [
   5994
  ],
  "name": "Iced Shaken Espresso",
  "cat": "frio",
  "img": "iced9",
  "desc": "Espresso agitado con hielo para una textura espumosa.",
  "note": ""
 },
 {
  "refs": [
   5995
  ],
  "name": "Iced Brown Sugar Oatmilk Shaken Espresso",
  "cat": "frio",
  "img": "iced10",
  "desc": "Espresso agitado con hielo, bebida de avena y azúcar moreno.",
  "note": ""
 },
 {
  "refs": [
   5996
  ],
  "name": "SkinnyDipped Lemon Bliss Almonds",
  "cat": "snacks",
  "img": "snack5",
  "desc": "Almendras con un toque de limón.",
  "note": ""
 },
 {
  "refs": [
   5997
  ],
  "name": "SkinnyDipped Dark Chocolate Cocoa Almonds",
  "cat": "snacks",
  "img": "snack6",
  "desc": "Almendras con chocolate negro y cacao.",
  "note": ""
 },
 {
  "refs": [
   5998
  ],
  "name": "Blueberry Streusel Muffin",
  "cat": "dulces",
  "img": "bake8",
  "desc": "Muffin de arándanos con cobertura crujiente.",
  "note": ""
 },
 {
  "refs": [
   5999
  ],
  "name": "Cortado",
  "cat": "cafe",
  "img": "warm5",
  "desc": "Una medida corta de café con un poco de leche.",
  "note": ""
 },
 {
  "refs": [
   6000
  ],
  "name": "Lemonade",
  "cat": "frescas",
  "img": "shake12",
  "desc": "Limonada para acompañar algo dulce o salado.",
  "note": ""
 },
 {
  "refs": [
   6001
  ],
  "name": "Agua Mineral",
  "cat": "frescas",
  "img": "shake15",
  "desc": "Agua mineral.",
  "note": ""
 },
 {
  "refs": [
   6002
  ],
  "name": "Latte Macchiato",
  "cat": "cafe",
  "img": "warm11",
  "desc": "Leche caliente con un toque de espresso.",
  "note": ""
 },
 {
  "refs": [
   6003
  ],
  "name": "Affogato",
  "cat": "postres",
  "img": "snack14",
  "desc": "Café y helado en un mismo postre.",
  "note": ""
 },
 {
  "refs": [
   6004
  ],
  "name": "Café con Vainilla",
  "cat": "cafe",
  "img": "warm15",
  "desc": "Un café con el aroma dulce de la vainilla.",
  "note": ""
 },
 {
  "refs": [
   6005
  ],
  "name": "Café con Caramelo",
  "cat": "cafe",
  "img": "warm6",
  "desc": "El clásico café con un toque de caramelo.",
  "note": ""
 },
 {
  "refs": [
   6006
  ],
  "name": "Chocolate Caliente",
  "cat": "te",
  "img": "warm9",
  "desc": "El clásico chocolate caliente de la casa.",
  "note": ""
 },
 {
  "refs": [
   6007
  ],
  "name": "Té negro",
  "cat": "te",
  "img": "warm12",
  "desc": "Té negro de sabor intenso.",
  "note": ""
 },
 {
  "refs": [
   6008
  ],
  "name": "Té verde",
  "cat": "te",
  "img": "warm13",
  "desc": "Una taza de té verde de sabor vegetal.",
  "note": ""
 },
 {
  "refs": [
   6009
  ],
  "name": "Té de Manzanilla",
  "cat": "te",
  "img": "warm14",
  "desc": "Infusión de flores de manzanilla.",
  "note": ""
 },
 {
  "refs": [
   6010
  ],
  "name": "Té frío de Durazno",
  "cat": "te",
  "img": "shake13",
  "desc": "Té helado con un toque de durazno.",
  "note": ""
 },
 {
  "refs": [
   6011
  ],
  "name": "Cookies con chips de Chocolate",
  "cat": "dulces",
  "img": "bake12",
  "desc": "Galletas con chips de chocolate.",
  "note": ""
 },
 {
  "refs": [
   6012
  ],
  "name": "Cookies con chips de Chocolate Blanco",
  "cat": "dulces",
  "img": "bake13",
  "desc": "Galletas con trozos de chocolate blanco.",
  "note": ""
 },
 {
  "refs": [
   6013
  ],
  "name": "Dona Glaseada",
  "cat": "dulces",
  "img": "bake0",
  "desc": "Dona con glaseado clásico.",
  "note": ""
 },
 {
  "refs": [
   6014
  ],
  "name": "Dona con Chocolate Blanco",
  "cat": "dulces",
  "img": "bake1",
  "desc": "Dona cubierta de chocolate blanco.",
  "note": ""
 },
 {
  "refs": [
   6015
  ],
  "name": "Dona con Chispas",
  "cat": "dulces",
  "img": "bake2",
  "desc": "Dona con chispas de colores.",
  "note": ""
 },
 {
  "refs": [
   6016
  ],
  "name": "Dona rellena de Crema Pastelera",
  "cat": "dulces",
  "img": "bake3",
  "desc": "Dona con corazón de crema pastelera.",
  "note": ""
 },
 {
  "refs": [
   6017
  ],
  "name": "Dona rellena de Nutella",
  "cat": "dulces",
  "img": "bake4",
  "desc": "Dona con relleno de Nutella.",
  "note": ""
 },
 {
  "refs": [
   6018
  ],
  "name": "Muffin de Chocolate",
  "cat": "dulces",
  "img": "bake5",
  "desc": "Muffin de chocolate.",
  "note": ""
 },
 {
  "refs": [
   6019
  ],
  "name": "Muffin de Vainilla",
  "cat": "dulces",
  "img": "bake6",
  "desc": "Muffin de vainilla.",
  "note": ""
 },
 {
  "refs": [
   6020
  ],
  "name": "Muffin relleno de Nutella",
  "cat": "dulces",
  "img": "snack15",
  "desc": "Muffin con centro de Nutella.",
  "note": ""
 },
 {
  "refs": [
   6021
  ],
  "name": "Muffin relleno de Crema Pastelera",
  "cat": "dulces",
  "img": "bake7",
  "desc": "Muffin con relleno de crema pastelera.",
  "note": ""
 },
 {
  "refs": [
   6022
  ],
  "name": "Medialuna Dulce",
  "cat": "dulces",
  "img": "cake15",
  "desc": "La medialuna dulce de la casa.",
  "note": ""
 },
 {
  "refs": [
   6024
  ],
  "name": "Tiramisú",
  "cat": "postres",
  "img": "cake4",
  "desc": "Un clásico italiano con capas de crema y café.",
  "note": ""
 },
 {
  "refs": [
   6026
  ],
  "name": "Red Velvet",
  "cat": "postres",
  "img": "cake5",
  "desc": "Tarta red velvet en capas.",
  "note": ""
 },
 {
  "refs": [
   6027
  ],
  "name": "Pastel Helado",
  "cat": "postres",
  "img": "cake6",
  "desc": "Una porción de pastel helado.",
  "note": ""
 },
 {
  "refs": [
   6028
  ],
  "name": "Chocotorta",
  "cat": "postres",
  "img": "cake7",
  "desc": "Postre en capas de galletas de chocolate y crema.",
  "note": ""
 },
 {
  "refs": [
   6029
  ],
  "name": "Batido de Vainilla",
  "cat": "batidos",
  "img": "shake6",
  "desc": "Batido cremoso con sabor a vainilla.",
  "note": ""
 },
 {
  "refs": [
   6030
  ],
  "name": "Batido de Chocolate",
  "cat": "batidos",
  "img": "shake1",
  "desc": "Chocolate en versión batida y fría.",
  "note": ""
 },
 {
  "refs": [
   6031
  ],
  "name": "Batido Chocolate con Oreo",
  "cat": "batidos",
  "img": "shake3",
  "desc": "Batido de chocolate con galletas Oreo.",
  "note": ""
 },
 {
  "refs": [
   6032
  ],
  "name": "Batido Cookies & Cream",
  "cat": "batidos",
  "img": "shake3",
  "desc": "Batido de crema y galletas.",
  "note": ""
 },
 {
  "refs": [
   6033
  ],
  "name": "Jugo de Naranja",
  "cat": "frescas",
  "img": "shake9",
  "desc": "Jugo de naranja.",
  "note": ""
 },
 {
  "refs": [
   6034
  ],
  "name": "Jugo de Durazno",
  "cat": "frescas",
  "img": "shake10",
  "desc": "Jugo de durazno.",
  "note": ""
 },
 {
  "refs": [
   6035
  ],
  "name": "Jugo de Mango",
  "cat": "frescas",
  "img": "shake11",
  "desc": "Jugo de mango.",
  "note": ""
 },
 {
  "refs": [
   6036
  ],
  "name": "E-Cola",
  "cat": "frescas",
  "img": "snack11",
  "desc": "Refresco de cola.",
  "note": ""
 },
 {
  "refs": [
   6037
  ],
  "name": "Limonada",
  "cat": "frescas",
  "img": "shake12",
  "desc": "Una bebida refrescante de limón.",
  "note": ""
 },
 {
  "refs": [
   6038
  ],
  "name": "Pastafrola",
  "cat": "postres",
  "img": "cake8",
  "desc": "Tarta de masa dulce con enrejado clásico.",
  "note": ""
 },
 {
  "refs": [
   6039
  ],
  "name": "Lemon Pie",
  "cat": "postres",
  "img": "cake9",
  "desc": "Tarta de limón.",
  "note": ""
 },
 {
  "refs": [
   6040
  ],
  "name": "Sandwich de jamon y queso",
  "cat": "salados",
  "img": "snack8",
  "desc": "Sándwich de jamón y queso.",
  "note": ""
 },
 {
  "refs": [
   6041
  ],
  "name": "Comida para Gato",
  "cat": "gatos",
  "img": "snack12",
  "desc": "Una ración de comida para tu gato.",
  "note": ""
 },
 {
  "refs": [
   6042
  ],
  "name": "Premio para gatos",
  "cat": "gatos",
  "img": "snack13",
  "desc": "Un premio para tu compañero felino.",
  "note": ""
 },
 {
  "refs": [
   6043
  ],
  "name": "Medialuna Salada",
  "cat": "salados",
  "img": "horno0",
  "desc": "Nuestra versión salada de la medialuna.",
  "note": ""
 },
 {
  "refs": [
   6044
  ],
  "name": "Café Irlandés",
  "cat": "cafe",
  "img": "warm3",
  "desc": "Una versión de café inspirada en el clásico irlandés.",
  "note": ""
 },
 {
  "refs": [
   6045
  ],
  "name": "Tarta de Queso",
  "cat": "postres",
  "img": "horno5",
  "desc": "Una porción de tarta de queso.",
  "note": ""
 },
 {
  "refs": [
   6046
  ],
  "name": "Trozo de Pie",
  "cat": "postres",
  "img": "cake10",
  "desc": "Una porción de pie. Consulta el sabor en barra.",
  "note": ""
 },
 {
  "refs": [
   6047
  ],
  "name": "Tarta zanahoria",
  "cat": "postres",
  "img": "cake11",
  "desc": "Tarta de zanahoria.",
  "note": ""
 },
 {
  "refs": [
   6048
  ],
  "name": "Tarta Manzana",
  "cat": "postres",
  "img": "cake10",
  "desc": "Tarta de manzana.",
  "note": ""
 },
 {
  "refs": [
   6049
  ],
  "name": "Brownie con nueces",
  "cat": "postres",
  "img": "cake12",
  "desc": "Brownie de chocolate con nueces.",
  "note": "Receta personalizada por Louisa Rowe"
 },
 {
  "refs": [
   6051
  ],
  "name": "Pistachio Crème Frappuccino® Blended Beverage",
  "cat": "frappe",
  "img": "shake5",
  "desc": "La versión crème del frappé de pistacho.",
  "note": ""
 },
 {
  "refs": [
   6052
  ],
  "name": "Pistachio Crème",
  "cat": "te",
  "img": "warm10",
  "desc": "Bebida cremosa de pistacho.",
  "note": ""
 },
 {
  "refs": [
   6053
  ],
  "name": "Pistachio Latte",
  "cat": "cafe",
  "img": "warm10",
  "desc": "Un latte con el sabor característico del pistacho.",
  "note": ""
 },
 {
  "refs": [
   6055
  ],
  "name": "Pistachio Cream Cold Brew",
  "cat": "frio",
  "img": "iced11",
  "desc": "Café de extracción en frío con crema de pistacho.",
  "note": ""
 },
 {
  "refs": [
   6056
  ],
  "name": "Pistachio Cortado",
  "cat": "cafe",
  "img": "warm10",
  "desc": "Café corto con leche y un toque de pistacho.",
  "note": ""
 },
 {
  "refs": [
   6078
  ],
  "name": "Café Hólandes",
  "cat": "cafe",
  "img": "warm11",
  "desc": "Una de las especialidades de café de la carta de Moon’s.",
  "note": ""
 },
 {
  "refs": [
   6084
  ],
  "name": "Moon's Black Coffee",
  "cat": "cafe",
  "img": "warm0",
  "desc": "El café negro de Moon’s Coffee. Para quienes prefieren el sabor del café solo.",
  "note": ""
 },
 {
  "refs": [
   6085
  ],
  "name": "Iced Jamaican Tea",
  "cat": "te",
  "img": "shake14",
  "desc": "Té de Jamaica en su versión fría.",
  "note": "Receta personalizada por Dana Wichsand"
 },
 {
  "refs": [
   6086
  ],
  "name": "Maelis Bocata's",
  "cat": "salados",
  "img": "snack9",
  "desc": "El bocata de Maelis.",
  "note": "Sandwich de Jamon, Tomate y Aceite de Oliva (Receta personalizada de Maelis Strixmore)"
 },
 {
  "refs": [
   6421
  ],
  "name": "Waffles con chocolate",
  "cat": "postres",
  "img": "cake13",
  "desc": "Waffles cubiertos de chocolate.",
  "note": ""
 },
 {
  "refs": [
   6426
  ],
  "name": "Caramel Cappuccino",
  "cat": "cafe",
  "img": "warm6",
  "desc": "Espuma de cappuccino con un toque de caramelo.",
  "note": ""
 },
 {
  "refs": [
   6482
  ],
  "name": "Moon's Frappé - Chocolate",
  "cat": "frappe",
  "img": "shake1",
  "desc": "El frappé de chocolate de Moon’s Coffee.",
  "note": ""
 },
 {
  "refs": [
   6483
  ],
  "name": "Batido de Fresa",
  "cat": "batidos",
  "img": "shake7",
  "desc": "Un batido con sabor a fresa.",
  "note": ""
 },
 {
  "refs": [
   6684
  ],
  "name": "Iced Nappolitanne Latte",
  "cat": "frio",
  "img": "iced15",
  "desc": "Un latte helado inspirado en los sabores del helado napolitano.",
  "note": ""
 },
 {
  "refs": [
   6698
  ],
  "name": "Moccha Macciato de Fresa",
  "cat": "te",
  "img": "iced15",
  "desc": "Una combinación de mocha, macchiato y fresa.",
  "note": ""
 },
 {
  "refs": [
   7765
  ],
  "name": "Batido de Piña - Moon's Coffee",
  "cat": "batidos",
  "img": "pina",
  "desc": "El batido de piña de Moon’s Coffee.",
  "note": "Batido personalizado por Louisa Rowe"
 }
].map(p=>{
 const id=slug(p.name)
 return {...p,id,url:'/carta/'+id+'/',drink:['cafe','frio','te','matcha','frappe','batidos','frescas'].includes(p.cat)}
})
export const product=id=>products.find(p=>p.id===id)
export const byRef=n=>products.find(p=>p.refs.includes(n))
export const guides=[
 ['Filtro V60','Media','15 g','250 ml','93 °C',180,['Aclara el filtro de papel con agua caliente y desecha el agua. Añade el café y nivélalo.','Empieza el cronómetro y vierte 45 ml en espiral. Deja que el café se hidrate durante 30 segundos.','Vierte hasta alcanzar 150 ml al primer minuto. Completa los 250 ml antes del minuto dos y deja escurrir.'],'cafe-americano'],
 ['Italiana','Media fina','16 g','150 ml','Caliente',180,['Llena la base con agua caliente sin cubrir la válvula. Ajusta las cantidades a tu cafetera.','Llena el filtro de café sin prensarlo. Enrosca la base con un paño y coloca la cafetera a fuego medio bajo.','Retira del fuego al primer burbujeo y enfría la base con un paño húmedo. Prioriza el sonido al tiempo orientativo.'],'moon-s-black-coffee'],
 ['Prensa francesa','Gruesa','20 g','300 ml','94 °C',240,['Precalienta la jarra y vacíala. Añade el café molido.','Vierte toda el agua, inicia el cronómetro y remueve suavemente para mojar el café por igual.','Espera cuatro minutos con la tapa puesta. Baja el émbolo lentamente y sirve todo el café.'],'cafe-misto'],
 ['Espresso','Fina','18 g','36 g en taza','92 °C',28,['Seca el portafiltro, reparte el café recién molido y prensa con la base horizontal.','Pon la taza sobre una báscula y tara. Inicia la extracción y el cronómetro a la vez.','Corta al llegar a 36 g. Si tardó menos de 25 segundos, prueba una molienda más fina. Si pasó de 32, una más gruesa.'],'espresso']
]
