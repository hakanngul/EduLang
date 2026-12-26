// Flutter Academy ortak yardımcıları. Dersler statiktir (kod tarayıcıda çalıştırılmaz);
// doğrulama scripts/check-flutter-curriculum.mjs içinde `flutter analyze` + `flutter test` ile yapılır.
// Kod parçalarında `${` yerine `§{` yazılır (JS şablonu ile karışmasın); F etiketi bunu `${` yapar.
export const edition='Flutter 3.x belgeleri · 16.12.2026 tarihinde doğrulandı'
export const doc=(title,url)=>[title,url,edition]
const W='https://docs.flutter.dev/'
const A='https://api.flutter.dev/flutter/'
export const flSources={
 intro:doc('Flutter · Introduction to widgets',W+'ui/widgets-intro'),
 layout:doc('Flutter · Layouts',W+'ui/layout'),
 constraints:doc('Flutter · Understanding constraints',W+'ui/layout/constraints'),
 text:doc('Flutter API · Text',A+'widgets/Text-class.html'),
 container:doc('Flutter API · Container',A+'widgets/Container-class.html'),
 rowcol:doc('Flutter API · Row',A+'widgets/Row-class.html'),
 expanded:doc('Flutter API · Expanded',A+'widgets/Expanded-class.html'),
 stack:doc('Flutter API · Stack',A+'widgets/Stack-class.html'),
 material:doc('Flutter · Material 3',W+'ui/design/material'),
 theme:doc('Flutter · Use themes to share colors and font styles',W+'cookbook/design/themes'),
 scaffold:doc('Flutter API · Scaffold',A+'material/Scaffold-class.html'),
 listview:doc('Flutter · Work with long lists',W+'cookbook/lists/long-lists'),
 grid:doc('Flutter · Create a grid list',W+'cookbook/lists/grid-lists'),
 buttons:doc('Flutter · Buttons (Material)',A+'material/ElevatedButton-class.html'),
 gestures:doc('Flutter · Handle taps',W+'cookbook/gestures/handling-taps'),
 textfield:doc('Flutter · Retrieve the value of a text field',W+'cookbook/forms/retrieve-input'),
 forms:doc('Flutter · Build a form with validation',W+'cookbook/forms/validation'),
 state:doc('Flutter · Adding interactivity',W+'ui/interactivity'),
 stateMgmt:doc('Flutter · State management',W+'data-and-backend/state-mgmt/intro'),
 ephemeral:doc('Flutter · Differentiate between ephemeral state and app state',W+'data-and-backend/state-mgmt/ephemeral-vs-app'),
 simple:doc('Flutter · Simple app state management',W+'data-and-backend/state-mgmt/simple'),
 nav:doc('Flutter · Navigate to a new screen and back',W+'cookbook/navigation/navigation-basics'),
 namedRoutes:doc('Flutter · Navigation and routing',W+'ui/navigation'),
 passData:doc('Flutter · Send data to a new screen',W+'cookbook/navigation/passing-data'),
 anim:doc('Flutter · Introduction to animations',W+'ui/animations'),
 implicit:doc('Flutter · Implicit animations',W+'ui/animations/implicit-animations'),
 explicit:doc('Flutter · Explicit animations',W+'ui/animations/tutorial'),
 futures:doc('Flutter · Fetch data from the internet',W+'cookbook/networking/fetch-data'),
 json:doc('Flutter · JSON and serialization',W+'data-and-backend/serialization/json'),
 futureBuilder:doc('Flutter API · FutureBuilder',A+'widgets/FutureBuilder-class.html'),
 streamBuilder:doc('Flutter API · StreamBuilder',A+'widgets/StreamBuilder-class.html'),
 arch:doc('Flutter · Architecture recommendations and resources',W+'app-architecture'),
 testing:doc('Flutter · Testing Flutter apps',W+'testing/overview'),
 widgetTest:doc('Flutter · Introduction to widget testing',W+'cookbook/testing/widget/introduction'),
 tapTest:doc('Flutter · Tap, drag, and enter text',W+'cookbook/testing/widget/tap-drag'),
 responsive:doc('Flutter · Adaptive and responsive design',W+'ui/adaptive-responsive'),
 safeArea:doc('Flutter API · SafeArea',A+'widgets/SafeArea-class.html'),
 assets:doc('Flutter · Adding assets and images',W+'ui/assets/assets-and-images'),
 platform:doc('Flutter · Platform integration',W+'platform-integration'),
 perf:doc('Flutter · Performance best practices',W+'perf/best-practices'),
 a11y:doc('Flutter · Accessibility',W+'ui/accessibility'),
 release:doc('Flutter · Build and release an Android app',W+'deployment/android'),
 dartpad:doc('DartPad',"https://dartpad.dev/"),
}
const pad=code=>code.replace(/^\n/,'').replace(/\n$/,'')
export const F=(s,...v)=>pad(String.raw(s,...v).replace(/§/g,'$'))
// Statik ders: tests = {mode:'static', widgetTest}. widgetTest, çözüm uygulamasına uygulanan widget testinin gövdesidir.
export function fl(moduleId,slug,title,summary,explanation,objectives,c){
 const {example,task,starter,sol,text,hints,wtest='',sources,minutes=20,xp=50}=c
 const solution=/import '/.test(sol)?pad(sol):"import 'package:flutter/material.dart';\n\n"+pad(sol)
 return {moduleId,slug,title,summary,minutes,xp,explanation,objectives,example:pad(example),exercise:task,starter:pad(starter),hints,
  solution:`${text}\n\n\`\`\`dart\n${solution}\n\`\`\``,tests:{mode:'static',widgetTest:wtest.trim()},sources}
}
