function t(t,e,i,s){var o,r=arguments.length,n=r<3?e:null===s?s=Object.getOwnPropertyDescriptor(e,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)n=Reflect.decorate(t,e,i,s);else for(var a=t.length-1;a>=0;a--)(o=t[a])&&(n=(r<3?o(n):r>3?o(e,i,n):o(e,i))||n);return r>3&&n&&Object.defineProperty(e,i,n),n}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),o=new WeakMap;let r=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=o.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&o.set(e,t))}return t}toString(){return this.cssText}};const n=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,s)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[s+1],t[0]);return new r(i,t,s)},a=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new r("string"==typeof t?t:t+"",void 0,s))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:d,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,g=globalThis,_=g.trustedTypes,m=_?_.emptyScript:"",b=g.reactiveElementPolyfillSupport,f=(t,e)=>t,v={toAttribute(t,e){switch(e){case Boolean:t=t?m:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},w=(t,e)=>!l(t,e),y={attribute:!0,type:String,converter:v,reflect:!1,useDefault:!1,hasChanged:w};Symbol.metadata??=Symbol("metadata"),g.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=y){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(t,i,e);void 0!==s&&c(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){const{get:s,set:o}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:s,set(e){const r=s?.call(this);o?.call(this,e),this.requestUpdate(t,r,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??y}static _$Ei(){if(this.hasOwnProperty(f("elementProperties")))return;const t=u(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(f("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(f("properties"))){const t=this.properties,e=[...d(t),...p(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(a(t))}else void 0!==t&&e.push(a(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,s)=>{if(i)t.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of s){const s=document.createElement("style"),o=e.litNonce;void 0!==o&&s.setAttribute("nonce",o),s.textContent=i.cssText,t.appendChild(s)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(void 0!==s&&!0===i.reflect){const o=(void 0!==i.converter?.toAttribute?i.converter:v).toAttribute(e,i.type);this._$Em=t,null==o?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){const i=this.constructor,s=i._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=i.getPropertyOptions(s),o="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:v;this._$Em=s;const r=o.fromAttribute(e,t.type);this[s]=r??this._$Ej?.get(s)??r,this._$Em=null}}requestUpdate(t,e,i,s=!1,o){if(void 0!==t){const r=this.constructor;if(!1===s&&(o=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??w)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:o},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),!0!==o||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,s=this[e];!0!==t||this._$AL.has(e)||void 0===s||this.C(e,void 0,i,s)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[f("elementProperties")]=new Map,x[f("finalized")]=new Map,b?.({ReactiveElement:x}),(g.reactiveElementVersions??=[]).push("2.1.2");const $=globalThis,k=t=>t,C=$.trustedTypes,S=C?C.createPolicy("lit-html",{createHTML:t=>t}):void 0,A="$lit$",L=`lit$${Math.random().toFixed(9).slice(2)}$`,E="?"+L,H=`<${E}>`,V=document,M=()=>V.createComment(""),D=t=>null===t||"object"!=typeof t&&"function"!=typeof t,O=Array.isArray,N="[ \t\n\f\r]",B=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,z=/-->/g,T=/>/g,R=RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),q=/'/g,P=/"/g,I=/^(?:script|style|textarea|title)$/i,U=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),j=U(1),W=U(2),F=Symbol.for("lit-noChange"),Z=Symbol.for("lit-nothing"),K=new WeakMap,J=V.createTreeWalker(V,129);function G(t,e){if(!O(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==S?S.createHTML(e):e}const Q=(t,e)=>{const i=t.length-1,s=[];let o,r=2===e?"<svg>":3===e?"<math>":"",n=B;for(let e=0;e<i;e++){const i=t[e];let a,l,c=-1,h=0;for(;h<i.length&&(n.lastIndex=h,l=n.exec(i),null!==l);)h=n.lastIndex,n===B?"!--"===l[1]?n=z:void 0!==l[1]?n=T:void 0!==l[2]?(I.test(l[2])&&(o=RegExp("</"+l[2],"g")),n=R):void 0!==l[3]&&(n=R):n===R?">"===l[0]?(n=o??B,c=-1):void 0===l[1]?c=-2:(c=n.lastIndex-l[2].length,a=l[1],n=void 0===l[3]?R:'"'===l[3]?P:q):n===P||n===q?n=R:n===z||n===T?n=B:(n=R,o=void 0);const d=n===R&&t[e+1].startsWith("/>")?" ":"";r+=n===B?i+H:c>=0?(s.push(a),i.slice(0,c)+A+i.slice(c)+L+d):i+L+(-2===c?e:d)}return[G(t,r+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),s]};class Y{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let o=0,r=0;const n=t.length-1,a=this.parts,[l,c]=Q(t,e);if(this.el=Y.createElement(l,i),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=J.nextNode())&&a.length<n;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(A)){const e=c[r++],i=s.getAttribute(t).split(L),n=/([.?@])?(.*)/.exec(e);a.push({type:1,index:o,name:n[2],strings:i,ctor:"."===n[1]?st:"?"===n[1]?ot:"@"===n[1]?rt:it}),s.removeAttribute(t)}else t.startsWith(L)&&(a.push({type:6,index:o}),s.removeAttribute(t));if(I.test(s.tagName)){const t=s.textContent.split(L),e=t.length-1;if(e>0){s.textContent=C?C.emptyScript:"";for(let i=0;i<e;i++)s.append(t[i],M()),J.nextNode(),a.push({type:2,index:++o});s.append(t[e],M())}}}else if(8===s.nodeType)if(s.data===E)a.push({type:2,index:o});else{let t=-1;for(;-1!==(t=s.data.indexOf(L,t+1));)a.push({type:7,index:o}),t+=L.length-1}o++}}static createElement(t,e){const i=V.createElement("template");return i.innerHTML=t,i}}function X(t,e,i=t,s){if(e===F)return e;let o=void 0!==s?i._$Co?.[s]:i._$Cl;const r=D(e)?void 0:e._$litDirective$;return o?.constructor!==r&&(o?._$AO?.(!1),void 0===r?o=void 0:(o=new r(t),o._$AT(t,i,s)),void 0!==s?(i._$Co??=[])[s]=o:i._$Cl=o),void 0!==o&&(e=X(t,o._$AS(t,e.values),o,s)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??V).importNode(e,!0);J.currentNode=s;let o=J.nextNode(),r=0,n=0,a=i[0];for(;void 0!==a;){if(r===a.index){let e;2===a.type?e=new et(o,o.nextSibling,this,t):1===a.type?e=new a.ctor(o,a.name,a.strings,this,t):6===a.type&&(e=new nt(o,this,t)),this._$AV.push(e),a=i[++n]}r!==a?.index&&(o=J.nextNode(),r++)}return J.currentNode=V,s}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=Z,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=X(this,t,e),D(t)?t===Z||null==t||""===t?(this._$AH!==Z&&this._$AR(),this._$AH=Z):t!==this._$AH&&t!==F&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>O(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==Z&&D(this._$AH)?this._$AA.nextSibling.data=t:this.T(V.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,s="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=Y.createElement(G(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{const t=new tt(s,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=K.get(t.strings);return void 0===e&&K.set(t.strings,e=new Y(t)),e}k(t){O(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,s=0;for(const o of t)s===e.length?e.push(i=new et(this.O(M()),this.O(M()),this,this.options)):i=e[s],i._$AI(o),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=k(t).nextSibling;k(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class it{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,o){this.type=1,this._$AH=Z,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=Z}_$AI(t,e=this,i,s){const o=this.strings;let r=!1;if(void 0===o)t=X(this,t,e,0),r=!D(t)||t!==this._$AH&&t!==F,r&&(this._$AH=t);else{const s=t;let n,a;for(t=o[0],n=0;n<o.length-1;n++)a=X(this,s[i+n],e,n),a===F&&(a=this._$AH[n]),r||=!D(a)||a!==this._$AH[n],a===Z?t=Z:t!==Z&&(t+=(a??"")+o[n+1]),this._$AH[n]=a}r&&!s&&this.j(t)}j(t){t===Z?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class st extends it{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===Z?void 0:t}}class ot extends it{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==Z)}}class rt extends it{constructor(t,e,i,s,o){super(t,e,i,s,o),this.type=5}_$AI(t,e=this){if((t=X(this,t,e,0)??Z)===F)return;const i=this._$AH,s=t===Z&&i!==Z||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==Z&&(i===Z||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class nt{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){X(this,t)}}const at=$.litHtmlPolyfillSupport;at?.(Y,et),($.litHtmlVersions??=[]).push("3.3.2");const lt=(t,e,i)=>{const s=i?.renderBefore??e;let o=s._$litPart$;if(void 0===o){const t=i?.renderBefore??null;s._$litPart$=o=new et(e.insertBefore(M(),t),t,void 0,i??{})}return o._$AI(t),o},ct=globalThis;let ht=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=lt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};ht._$litElement$=!0,ht.finalized=!0,ct.litElementHydrateSupport?.({LitElement:ht});const dt=ct.litElementPolyfillSupport;dt?.({LitElement:ht}),(ct.litElementVersions??=[]).push("4.2.2");const pt=t=>(e,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(t,e)}):customElements.define(t,e)},ut={attribute:!0,type:String,converter:v,reflect:!1,hasChanged:w},gt=(t=ut,e,i)=>{const{kind:s,metadata:o}=i;let r=globalThis.litPropertyMetadata.get(o);if(void 0===r&&globalThis.litPropertyMetadata.set(o,r=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),r.set(i.name,t),"accessor"===s){const{name:s}=i;return{set(i){const o=e.get.call(this);e.set.call(this,i),this.requestUpdate(s,o,t,!0,i)},init(e){return void 0!==e&&this.C(s,void 0,t,e),e}}}if("setter"===s){const{name:s}=i;return function(i){const o=this[s];e.call(this,i),this.requestUpdate(s,o,t,!0,i)}}throw Error("Unsupported decorator location: "+s)};function _t(t){return(e,i)=>"object"==typeof i?gt(t,e,i):((t,e,i)=>{const s=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),s?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function mt(t){return _t({...t,state:!0,attribute:!1})}function bt(t,e){return(e,i,s)=>((t,e,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof e&&Object.defineProperty(t,e,i),i))(e,i,{get(){return(e=>e.renderRoot?.querySelector(t)??null)(this)}})}function ft(t,e){return Promise.race([t,new Promise((t,i)=>setTimeout(()=>i(new Error(`Timeout ${e}`)),1e4))])}const vt="switch_manager",wt=["single","restart","queued","parallel"];function yt(t){return t?`/${vt}/${t}`:`/${vt}`}const xt=(()=>{try{return new URL(import.meta.url).search}catch{return""}})();function $t(t){return`/assets/${vt}/${t}${xt}`}function kt(t){return`${vt}/${t}`}const Ct=`/${vt}`;function St(t,e=!1){e?history.replaceState(history.state,"",t):history.pushState({from:location.pathname},"",t),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:e}}))}async function At(){const t=Date.now();for(await new Promise(t=>setTimeout(t));history.state?.dialog&&Date.now()-t<1e3;)await new Promise(t=>setTimeout(t,10))}let Lt=!1;function Et(){return new Promise(t=>{const e=()=>{window.removeEventListener("popstate",e),clearTimeout(i),t()},i=setTimeout(e,1e3);window.addEventListener("popstate",e),history.back()})}const Ht=()=>location.pathname.startsWith(`${Ct}/`),Vt=()=>!!history.state?.from?.startsWith(Ct);async function Mt(){if(!Lt){Lt=!0;try{await At();for(let t=0;t<5&&Ht();t++){if(!Vt()){St(Ct,!0);break}await Et()}}finally{Lt=!1}}}const Dt=new Set;function Ot(t){Dt.add(t)}function Nt(t,e,i){const s=new CustomEvent(e,{bubbles:!0,composed:!0,detail:i});t.dispatchEvent(s)}function Bt(t){Dt.delete(t),Nt(t,"dialog-closed",{dialog:t.localName})}function zt(t,e){Nt(t,"hass-notification",{message:e})}function Tt(t,e,i,s){Nt(t,"show-dialog",{dialogTag:e,dialogImport:i,dialogParams:s})}const Rt=t=>[t.identifier||"",...t.extra_identifiers||[]];function qt(t,e,i,s){const o=s.trim();return o?t.filter(t=>String(t.id)!==String(i)&&(t.blueprint?.id??t.blueprint)===e&&Rt(t).includes(o)).map(t=>t.name):[]}const Pt=1,It=t=>(...e)=>({_$litDirective$:t,values:e});let Ut=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};const jt="important",Wt=" !"+jt,Ft=It(class extends Ut{constructor(t){if(super(t),t.type!==Pt||"style"!==t.name||t.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(t){return Object.keys(t).reduce((e,i)=>{const s=t[i];return null==s?e:e+`${i=i.includes("-")?i:i.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(t,[e]){const{style:i}=t.element;if(void 0===this.ft)return this.ft=new Set(Object.keys(e)),this.render(e);for(const t of this.ft)null==e[t]&&(this.ft.delete(t),t.includes("-")?i.removeProperty(t):i[t]=null);for(const t in e){const s=e[t];if(null!=s){this.ft.add(t);const e="string"==typeof s&&s.endsWith(Wt);t.includes("-")||e?i.setProperty(t,e?s.slice(0,-11):s,e?jt:""):i[t]=s}}return F}}),Zt={},Kt=It(class extends Ut{constructor(){super(...arguments),this.key=Z}render(t,e){return this.key=t,e}update(t,[e,i]){return e!==this.key&&(((t,e=Zt)=>{t._$AH=e})(t),this.key=e),i}}),Jt=["entity_id","device_id","area_id","floor_id","label_id"],Gt={lights:["Lights","light","On","Off"],switches:["Switches","switch","On","Off"],doors:["Doors","door","Open","Closed"],windows:["Windows","window","Open","Closed"],motion:["Motion and occupancy","motion sensor","Detected","Clear"],locks:["Locks","lock","Unlocked","Locked"],covers:["Blinds and curtains","blind","Open","Closed"],fans:["Fans","fan","On","Off"],media:["Media players","media player","Playing or on","Off or paused"]},Qt={binary_sensor:["on","off"],light:["on","off"],switch:["on","off"],input_boolean:["on","off"],fan:["on","off"],cover:["open","closed"],valve:["open","closed"],lock:["unlocked","locked","jammed"],person:["home","not_home"],device_tracker:["home","not_home"],alarm_control_panel:["triggered","disarmed","armed_away","armed_home","armed_night"],vacuum:["cleaning","docked","error"],media_player:["playing","off","paused"]},Yt=["off","closed","locked","not_home","disarmed","docked","idle","paused","standby"],Xt=t=>t.charAt(0).toUpperCase()+t.slice(1);function te(t){return!!t.entity||Jt.some(e=>t.target?.[e]?.length)}const ee=["area_id","floor_id","label_id"];function ie(t){return ee.some(e=>t.target?.[e]?.length)}const se=t=>[].concat(t??[]);function oe(t){return t.target??(t.entity?{entity_id:[t.entity]}:void 0)}function re(t,e){const i={};for(const e of Jt){const s=[].concat(t?.[e]??[]).filter(Boolean);s.length&&(i[e]=s)}const s={entity:void 0,target:void 0,kind:void 0},o={...s,target:i};return te(o)?ie(o)?{...o,kind:e}:1!==i.entity_id?.length||i.device_id?o:{...s,entity:i.entity_id[0]}:s}function ne(t,e){return t.states?.[e]?.attributes?.friendly_name??e}function ae(t,e,i){const s=t.states?.[e],o=t.formatEntityState;return s&&o?o(s,i):Xt(i.replace(/_/g," "))}function le(t,e){if(ie(e)){const t=Gt[e.kind??"lights"];return[t[2],t[3]]}const i=(e.target?.entity_id??[]).map(e=>{const i=Qt[e.split(".")[0]]??["on","off"];return[ae(t,e,i[0]),ae(t,e,i[1])]}),s=i.every(t=>t.join()===i[0].join());return s&&i.length?i[0]:["On or open","Off or closed"]}const ce={lights:["on","off"],switches:["on","off"],doors:["on","off"],windows:["on","off"],motion:["on","off"],locks:["unlocked","locked","jammed","unlocking","locking","open"],covers:["open","closed","opening","closing"],fans:["on","off"],media:["playing","paused","idle","on","off","standby"]};function he(t,e,i){return e.entity&&!e.target?ae(t,e.entity,i):"on"!==i&&"off"!==i||!e.target?Xt(i.replace(/_/g," ")):le(t,e)["on"===i?0:1]}function de(t){if(ie(t))return t.kind??"lights";const e=t.target?.entity_id??(t.entity?[t.entity]:[]);return[...new Set(e.map(t=>t.split(".")[0]))].sort().join()}function pe(t,e,i){if(te(t)&&de(t)===de(e))return i;if(!e.entity&&!ie(e)&&e.target?.device_id)return i;const s=ie(e)?ce[e.kind??"lights"]:Qt[de(e)];if(!s)return[];const o=i.filter(t=>s.includes(t));return o.length?o:[s[i.length&&Yt.includes(i[0])?1:0]]}function ue(t,e,i){if(!e.target)return e.entity?ne(t,e.entity):"";const s=t,o=e.target,r=(o.entity_id??[]).map(e=>ne(t,e));if(!ie(e))return o.device_id?.length?"a device with no entity chosen yet":`any of ${r.join(", ")}`;const n=[["in",(o.area_id??[]).map(t=>s.areas?.[t]?.name??t)],["on",(o.floor_id??[]).map(t=>s.floors?.[t]?.name??t)],["on",(o.device_id??[]).map(t=>s.devices?.[t]?.name_by_user??s.devices?.[t]?.name??t)],["labelled",(o.label_id??[]).map(t=>i[t]??t)]].filter(([,t])=>t.length).map(([t,e])=>`${t} ${e.join(" or ")}`),a=r.length?`, or ${r.join(" or ")},`:"";return`any ${Gt[e.kind??"lights"][1]} ${n.join(" or ")}${a}`}function ge(t,e){const i=e?Object.entries(t?.colors??{}).filter(([t,i])=>e.colors[t]!==i):[],s=e&&void 0!==t?.brightness&&t.brightness!==e.brightness?t.brightness:void 0;return{colors:i,brightness:s,any:i.length>0||void 0!==s}}const _e={white:"#fff4cc",red:"#ff0000",orange:"#ff8000",yellow:"#ffd500",green:"#00d000",cyan:"#00d0ff",blue:"#0048ff",purple:"#8000ff",magenta:"#ff00cc",pink:"#ff5c99"};function me(t,e,i){return t.connection.subscribeMessage(e,{type:kt("lights/subscribe"),...i?{config_id:i}:{}})}function be(t){const e={};for(const[i,s]of Object.entries(t.leds??{})){const t=we(s);t.active&&!se(t.active).length&&delete t.active,t.rows&&(t.rows=t.rows.filter(t=>se(t.state).length)),t.alerts&&(t.alerts=t.alerts.map(we).filter(t=>te(t)&&(void 0===t.state||se(t.state).length))),(s.alerts||s.on||s.off||te(t))&&(e[i]=t)}return t.leds?{...t,leds:e}:{...t}}const fe="#fff4cc",ve=t=>.55+.45*Math.min(1,t/100);function we(t){if(!t.target?.device_id)return{...t};const e={...t.target};delete e.device_id;const i={...t,target:e};return te(i)||delete i.target,i}function ye(t,e,i){const s=t.lights?.leds??[];return e.map(e=>{const o=s[e.led];if(!o)return Z;const r=void 0===o.button;if(!e.lit&&!r)return Z;const n=e.color??fe,a=n===fe,l={fill:n,stroke:a?"#d99a00":n,"--glow":a?"#ffc83d":n,opacity:String(ve(e.brightness))},c=e.lit?(h=e.effect)&&"solid"!==h?/chase|rise|fall/.test(h)?"chase":/blink|siren/.test(h)?h.startsWith("slow")?"blink slow":"blink":"pulse":"":"";var h;if(r){let t=o.x,s=o.width;if(i){const e=Math.max(s,i.height/14);t-=(e-s)/2,s=e}const r=o.height/4;return W`
        <g class="light bar" data-led=${e.led}>
          <rect class="base" x=${t} y=${o.y} width=${s} height=${o.height} rx="3"></rect>
          ${e.lit?W`<rect
                  class="glow ${c}"
                  x=${t} y=${o.y} width=${s}
                  height=${"chase"===c?r:o.height}
                  rx="3"
                  style=${Ft({...l,"--travel":o.height-r+"px","animation-direction":/rise/.test(e.effect??"")?"reverse":"normal"})}
                ></rect>`:Z}
        </g>`}const d=t.buttons[o.button];if(!d)return Z;const p=d.x>-1&&d.y>-1&&d.width>0?d.height>0?W`<rect class="glow ${c}" x=${d.x} y=${d.y} width=${d.width}
              height=${d.height} rx="6" style=${Ft(l)}></rect>`:W`<circle class="glow ${c}" cx=${d.x} cy=${d.y} r=${d.width}
              style=${Ft(l)}></circle>`:d.d?W`<path class="glow ${c}" d=${d.d} style=${Ft(l)}></path>`:Z;return W`<g class="light" data-led=${e.led}>${p}</g>`})}const xe=n`
  .light {
    pointer-events: none;
  }
  .light .base {
    fill: #33363a;
  }
  .light .glow {
    stroke-width: 2;
    filter: drop-shadow(0 0 6px var(--glow));
  }
  .light .pulse {
    animation: light-pulse 2s ease-in-out infinite;
  }
  .light .blink {
    animation: light-blink 0.6s steps(1) infinite;
  }
  .light .blink.slow {
    animation-duration: 1.6s;
  }
  .light .chase {
    animation: light-chase 1.4s linear infinite;
  }
  /* Where the press light is: a dark lens, not a lit one. */
  .led-spot {
    fill: #2b2e33;
    stroke: #8a8a8a;
    stroke-width: 2;
    pointer-events: none;
  }
  .led-blink {
    pointer-events: none;
    filter: drop-shadow(0 0 6px var(--glow));
    animation: led-blink 1.2s ease-out forwards;
  }
  @keyframes led-blink {
    0%,
    55% {
      opacity: var(--peak);
    }
    100% {
      opacity: 0;
    }
  }
  @keyframes light-pulse {
    50% {
      opacity: 0.15;
    }
  }
  @keyframes light-blink {
    50% {
      opacity: 0.08;
    }
  }
  @keyframes light-chase {
    to {
      transform: translateY(var(--travel));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .light .glow {
      animation: none !important;
    }
  }
`;let $e=class extends ht{constructor(){super(...arguments),this.heading="",this.wide=!1,this._pressOnBackdrop=!1,this._onKeydown=t=>{"Escape"===t.key&&this._close()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this._onKeydown)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this._onKeydown)}render(){return j`
      <div
        class="backdrop"
        @pointerdown=${this._onBackdropPress}
        @click=${this._onBackdropClick}
      >
        <div class="surface" @click=${this._stop}>
          <div class="header">
            <span class="title">${this.heading}</span>
            <ha-icon-button
              .path=${"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"}
              label="Close"
              @click=${this._close}
            ></ha-icon-button>
          </div>
          <div class="content"><slot></slot></div>
          <div class="actions"><slot name="actions"></slot></div>
        </div>
      </div>
    `}_stop(t){t.stopPropagation()}_onBackdropPress(t){this._pressOnBackdrop=t.target===t.currentTarget}_onBackdropClick(t){const e=this._pressOnBackdrop;this._pressOnBackdrop=!1,t.target===t.currentTarget&&e&&this._close()}_close(){this.dispatchEvent(new CustomEvent("closed"))}static{this.styles=n`
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 10;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .surface {
      background: var(--card-background-color, #1c1c1c);
      color: var(--primary-text-color);
      border-radius: var(--ha-dialog-border-radius, 24px);
      width: min(440px, calc(100vw - 24px));
      max-height: 90vh;
      max-height: 90dvh;
      display: flex;
      flex-direction: column;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      box-shadow: 0 11px 15px -7px rgba(0, 0, 0, 0.2),
        0 24px 38px 3px rgba(0, 0, 0, 0.14), 0 9px 46px 8px rgba(0, 0, 0, 0.12);
    }
    :host([wide]) .surface {
      width: min(720px, calc(100vw - 24px));
    }
    .header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 8px 4px 20px;
    }
    .title {
      flex: 1;
      min-width: 0;
      font-size: 20px;
    }
    .content {
      min-height: 0;
      padding: 8px 20px;
      overflow-y: auto;
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 12px 20px 16px;
    }
    ::slotted(button) {
      min-height: 40px;
      padding: 0 20px;
      border: 1px solid var(--divider-color);
      border-radius: 20px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
    }
    ::slotted(button.primary) {
      border-color: transparent;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    ::slotted(button.destructive) {
      border-color: transparent;
      background: var(--error-color, #db4437);
      color: #fff;
    }
  `}};t([_t()],$e.prototype,"heading",void 0),t([_t({type:Boolean,reflect:!0})],$e.prototype,"wide",void 0),$e=t([pt("switch-manager-dialog")],$e);const ke=n`
  :host {
    display: block;
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
    height: var(--header-height, 56px);
    box-sizing: border-box;
    padding: 0 12px;
    background: var(--app-header-background-color, var(--primary-color));
    color: var(--app-header-text-color, var(--text-primary-color, #fff));
    border-bottom: var(--app-header-border-bottom, none);
    font-size: 20px;
    font-weight: 400;
  }
  .toolbar .main-title {
    flex: 1;
    min-width: 0;
    margin: 0 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .view {
    height: calc(100vh - var(--header-height, 56px));
    height: calc(100dvh - var(--header-height, 56px));
    box-sizing: border-box;
    overflow-y: auto;
    /* Room to scroll the last item out from under the floating button. */
    padding-bottom: calc(96px + env(safe-area-inset-bottom));
  }
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 12px;
    box-sizing: border-box;
  }
  .menu-item ha-svg-icon {
    color: var(--secondary-text-color);
  }
  .menu-item.warning,
  .menu-item.warning ha-svg-icon {
    color: var(--error-color, #db4437);
  }
`,Ce=n`
  .thumb {
    width: 56px;
    height: 56px;
    box-sizing: border-box;
    padding: 5px;
    border-radius: 10px;
    background: rgba(127, 127, 127, 0.16);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .thumb {
    position: relative;
  }
  .thumb-icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    padding: 3px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.94);
    color: #1c1c1c;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
    --mdc-icon-size: 20px;
  }
  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.35));
  }
  .thumb ha-svg-icon {
    color: var(--primary-color);
    --mdc-icon-size: 32px;
    width: 32px;
    height: 32px;
  }
`;let Se=class extends ht{constructor(){super(...arguments),this._blueprints=[],this._filter="",this._protocol="",this._loading=!1,this._error=""}showDialog(t){Ot(this),this._params=t,this.hass=this.parentElement?.hass||document.querySelector("home-assistant")?.hass,this._loadBlueprints()}closeDialog(){this._params&&(this._params=void 0,this._blueprints=[],this._filter="",this._protocol="",Bt(this))}_protoKey(t){return"event_entity"===t.event_type?(t.service||"").toLowerCase():(t.event_type||"").split(/[._]/)[0]}async _loadBlueprints(){this._loading=!0,this._error="";try{const t=await this.hass.callWS({type:kt("blueprints")});this._blueprints=Object.values(t.blueprints)}catch(t){this._error=t?.message||"Could not load blueprints"}this._loading=!1}render(){if(!this._params)return j``;const t=new Map;for(const e of this._blueprints){const i=this._protoKey(e);i&&t.set(i,(t.get(i)||0)+1)}const e=[...t.entries()].sort((t,e)=>e[1]-t[1]),i=this._blueprints.filter(t=>{const e=!this._filter||t.name.toLowerCase().includes(this._filter.toLowerCase())||t.service.toLowerCase().includes(this._filter.toLowerCase()),i=!this._protocol||this._protoKey(t)===this._protocol;return e&&i});return j`
      <switch-manager-dialog wide @closed=${this.closeDialog} heading=${this._params.onSelect?"Select new device":"Select Blueprint"}>
        <div class="filters">
          <input
            class="search"
            type="text"
            placeholder="Search"
            .value=${this._filter}
            @input=${t=>this._filter=t.target.value}
          />
          <select
            class="protocol"
            .value=${this._protocol}
            @change=${t=>this._protocol=t.target.value}
          >
            <option value="">All (${this._blueprints.length})</option>
            ${e.map(([t,e])=>j`<option value=${t}>${t} (${e})</option>`)}
          </select>
        </div>
        ${this._loading?j`<p class="state">Loading…</p>`:this._error?j`<p class="state">${this._error}</p>`:0===i.length?j`<p class="state">No matching blueprints</p>`:""}
        <div class="blueprints">
          ${i.map(t=>j`
              <ha-card
                outlined
                class="blueprint-item"
                @click=${()=>this._selectBlueprint(t)}
              >
                <div class="card-content">
                  <div class="image thumb">
                    ${t.has_image?j`<img alt="" loading="lazy" src="${$t(t.id+".png")}" />`:j`<ha-svg-icon
                          .path=${"M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z"}
                        ></ha-svg-icon>`}
                  </div>
                  <div class="info">
                    <div class="name">${t.name}</div>
                    <div class="service">${t.service}</div>
                  </div>
                </div>
              </ha-card>
            `)}
        </div>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
      </switch-manager-dialog>
    `}async _selectBlueprint(t){const e=this._params?.onSelect;this.closeDialog(),await At(),e?e(t):St(yt(`new/${t.id}`))}static{this.styles=[Ce,n`
      .filters {
        position: sticky;
        top: -8px;
        z-index: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: -8px;
        padding: 8px 0;
        background: var(--card-background-color, #1c1c1c);
      }
      .search,
      .protocol {
        flex: 1 1 200px;
        min-width: 0;
        min-height: 44px;
        box-sizing: border-box;
        padding: 8px 12px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: var(--card-background-color, transparent);
        color: var(--primary-text-color);
        font: inherit;
      }
      .state {
        color: var(--secondary-text-color);
        text-align: center;
      }
      .blueprints {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 8px;
      }
      .blueprint-item {
        cursor: pointer;
      }
      .blueprint-item:hover {
        background: var(--secondary-background-color);
      }
      .card-content {
        padding: 8px;
        text-align: center;
      }
      .image.thumb {
        width: 100%;
        height: 104px;
        padding: 8px;
      }
      .image.thumb ha-svg-icon {
        --mdc-icon-size: 56px;
        width: 56px;
        height: 56px;
      }
      .name {
        margin-top: 8px;
        font-size: 14px;
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .service {
        font-size: 12px;
        color: var(--secondary-text-color);
      }
    `]}};t([mt()],Se.prototype,"_params",void 0),t([mt()],Se.prototype,"_blueprints",void 0),t([mt()],Se.prototype,"_filter",void 0),t([mt()],Se.prototype,"_protocol",void 0),t([mt()],Se.prototype,"_loading",void 0),t([mt()],Se.prototype,"_error",void 0),Se=t([pt("switch-manager-dialog-blueprint-selector")],Se);var Ae=Object.freeze({__proto__:null,get SwitchManagerDialogBlueprintSelector(){return Se}});let Le=class extends ht{constructor(){super(...arguments),this.path="M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",this.label="Menu",this.align="left",this._open=!1,this._onDocClick=t=>{t.composedPath().includes(this)||(this._open=!1)}}connectedCallback(){super.connectedCallback(),document.addEventListener("click",this._onDocClick)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("click",this._onDocClick)}render(){return j`
      <ha-icon-button
        .path=${this.path}
        .label=${this.label}
        @click=${this._toggle}
      ></ha-icon-button>
      <div
        class="surface ${this.align}"
        ?hidden=${!this._open}
        @click=${this._onSurfaceClick}
      >
        <slot></slot>
      </div>
    `}_toggle(t){t.stopPropagation(),this._open=!this._open}_onSurfaceClick(t){const e=t.target.closest(".menu-item");e&&e.hasAttribute("disabled")?t.stopPropagation():this._open=!1}static{this.styles=n`
    :host {
      position: relative;
      display: inline-flex;
    }
    .surface {
      position: absolute;
      top: 100%;
      z-index: 9;
      min-width: 200px;
      padding: 8px 0;
      background: var(--card-background-color, var(--paper-card-background-color, #1c1c1c));
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 12px;
      font-size: 16px;
      box-shadow: 0 5px 5px -3px rgba(0, 0, 0, 0.2),
        0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 2px rgba(0, 0, 0, 0.12);
      color: var(--primary-text-color);
    }
    .surface.left {
      right: 0;
    }
    .surface.right {
      left: 0;
    }
    .surface[hidden] {
      display: none;
    }
    ::slotted(.menu-item) {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 0 16px;
      height: 48px;
      cursor: pointer;
      white-space: nowrap;
      box-sizing: border-box;
    }
    ::slotted(.menu-item:hover) {
      background: var(--secondary-background-color, rgba(255, 255, 255, 0.05));
    }
    ::slotted(.menu-item[disabled]) {
      opacity: 0.5;
      pointer-events: none;
    }
    ::slotted(.menu-divider) {
      height: 1px;
      margin: 8px 0;
      background: var(--divider-color, rgba(255, 255, 255, 0.12));
    }
    ::slotted(.menu-item.warning) {
      color: var(--error-color, #db4437);
    }
  `}};t([_t()],Le.prototype,"path",void 0),t([_t()],Le.prototype,"label",void 0),t([_t()],Le.prototype,"align",void 0),t([mt()],Le.prototype,"_open",void 0),Le=t([pt("switch-manager-menu")],Le);let Ee=class extends ht{constructor(){super(...arguments),this.label="",this.path="",this.disabled=!1}render(){return j`
      <button type="button" ?disabled=${this.disabled} aria-label=${this.label}>
        <ha-svg-icon .path=${this.path}></ha-svg-icon>
        <span>${this.label}</span>
      </button>
    `}static{this.styles=n`
    :host {
      display: inline-block;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      height: 48px;
      padding: 0 20px 0 16px;
      border: none;
      border-radius: 16px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      font-family: inherit;
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.1px;
      cursor: pointer;
      box-shadow:
        0 3px 5px -1px rgba(0, 0, 0, 0.2),
        0 6px 10px 0 rgba(0, 0, 0, 0.14),
        0 1px 18px 0 rgba(0, 0, 0, 0.12);
      transition: box-shadow 0.2s;
      white-space: nowrap;
    }
    button:hover,
    button:focus-visible {
      box-shadow:
        0 5px 5px -3px rgba(0, 0, 0, 0.2),
        0 8px 10px 1px rgba(0, 0, 0, 0.14),
        0 3px 14px 2px rgba(0, 0, 0, 0.12);
      outline: none;
    }
    button:disabled {
      cursor: default;
      opacity: 0.6;
      box-shadow: none;
    }
    ha-svg-icon {
      width: 24px;
      height: 24px;
    }
  `}};function He(t){if(t.x>-1&&t.y>-1&&t.width>0)return t.height>0?{x:t.x,y:t.y,width:t.width,height:t.height}:{x:t.x-t.width,y:t.y-t.width,width:2*t.width,height:2*t.width};if(!t.d)return;const e="http://www.w3.org/2000/svg",i=document.createElementNS(e,"svg"),s=document.createElementNS(e,"path");s.setAttribute("d",t.d),i.appendChild(s),i.style.cssText="position:absolute;width:0;height:0",document.body.appendChild(i);const o=s.getBBox();return i.remove(),{x:o.x,y:o.y,width:o.width,height:o.height}}function Ve(t,e){const i=[];return t.map(t=>{if(!t)return;let[s,o]=t;const r=()=>i.some(([t,i])=>Math.hypot(t-s,i-o)<.95*e);for(let i=1;i<12&&r();i++)s=t[0]+(i%2?1:-1)*Math.ceil(i/2)*e,i>5&&(o=t[1]+e);return i.push([s,o]),[s,o]})}t([_t()],Ee.prototype,"label",void 0),t([_t()],Ee.prototype,"path",void 0),t([_t({type:Boolean,reflect:!0})],Ee.prototype,"disabled",void 0),Ee=t([pt("switch-manager-fab")],Ee);let Me=class extends ht{constructor(){super(...arguments),this.icons=[],this.rotate=0,this.compact=!1,this._loaded="",this._observer=new ResizeObserver(()=>this._measure())}connectedCallback(){super.connectedCallback(),this.parentElement&&this._observer.observe(this.parentElement)}disconnectedCallback(){this._observer.disconnect(),super.disconnectedCallback()}_measure(){const t=this.parentElement?.querySelector("img, svg");if(!t)return;const e=[t.clientWidth,t.clientHeight];e[0]===this._box?.[0]&&e[1]===this._box?.[1]||(this._box=e)}updated(){requestAnimationFrame(()=>this._measure());const t=this.blueprint?.id;if(!this.blueprint?.has_image||t===this._loaded)return;this._loaded=t,this._size=void 0;const e=new Image;e.onload=()=>{t===this._loaded&&(this._size=[e.width,e.height],requestAnimationFrame(()=>this._measure()))},e.src=$t(`${t}.png`)}render(){if(!this._size||!this._box||!this.icons.some(Boolean))return Z;const[t,e]=this._size,i=Math.min(this._box[0]/t,this._box[1]/e),s=1===this.blueprint.buttons.length,o=this.blueprint.buttons.map((i,o)=>{if(this.icons[o])return s?{x:.3*t,y:.3*e,width:.4*t,height:.4*e}:He(i)}),r=(t,e)=>Math.min(t.width,t.height)*i*e,n=this.compact?Math.min(...o.map(t=>t?r(t,.8):44)):0,a=o.map(t=>t?Math.round(this.compact?Math.min(22,Math.max(10,n)):Math.min(44,Math.max(14,r(t,.6)))):0),l=this.rotate*Math.PI/2,c=o.map(s=>{if(!s)return;const o=(s.x+s.width/2-t/2)*i,r=(s.y+s.height/2-e/2)*i;return[o*Math.cos(l)-r*Math.sin(l),o*Math.sin(l)+r*Math.cos(l)]});return Ve(c,Math.max(...a)+(this.compact?2:8)).map((t,e)=>t?j`<span
            class="badge"
            data-button=${e}
            style="left: calc(50% + ${t[0]}px); top: calc(50% + ${t[1]}px); --mdc-icon-size: ${a[e]}px"
          >
            <ha-icon .icon=${this.icons[e]}></ha-icon>
          </span>`:Z)}static{this.styles=n`
    :host {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    /* Light disc, dark glyph, dark rim: readable on white and black devices. */
    .badge {
      position: absolute;
      transform: translate(-50%, -50%);
      display: flex;
      padding: 3px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.94);
      color: #1c1c1c;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45), 0 1px 4px rgba(0, 0, 0, 0.5);
    }
    :host([compact]) .badge {
      padding: 1px;
    }
    ha-icon {
      display: flex;
    }
  `}};t([_t({attribute:!1})],Me.prototype,"blueprint",void 0),t([_t({attribute:!1})],Me.prototype,"icons",void 0),t([_t({type:Number})],Me.prototype,"rotate",void 0),t([_t({type:Boolean,reflect:!0})],Me.prototype,"compact",void 0),t([mt()],Me.prototype,"_size",void 0),t([mt()],Me.prototype,"_box",void 0),Me=t([pt("switch-manager-button-icons")],Me);let De=class extends ht{constructor(){super(...arguments),this.narrow=!1,this._data=[],this._loading=!0,this._error="",this._filter="",this._sortColumn="name",this._sortDirection="asc",this._groupByRoom=!1,this._lights={},this._sizes={},this._lightsRequest=0}connectedCallback(){super.connectedCallback();try{const t=JSON.parse(localStorage.getItem("switchManagerSort")||"{}");t.column&&(this._sortColumn=t.column),t.direction&&(this._sortDirection=t.direction),this._groupByRoom=!!t.groupByRoom}catch{}this._populateSwitches(),this._watchUpdates()}disconnectedCallback(){this._unwatchLights(),this._updatesUnsubscribe?.(),this._updatesUnsubscribe=void 0,super.disconnectedCallback()}async _watchUpdates(){const t=await this.hass.connection.subscribeEvents(()=>this._populateSwitches(),"switch_manager_config_updated");this.isConnected?(this._updatesUnsubscribe?.(),this._updatesUnsubscribe=t):t()}_unwatchLights(){this._lightsRequest++,this._lightsUnsubscribe?.(),this._lightsUnsubscribe=void 0}async _watchLights(){this._unwatchLights();const t=this._data.some(t=>t.switch.valid_blueprint&&t.switch.blueprint.lights?.leds?.length);if(!t||!this.isConnected)return;const e=this._lightsRequest;try{const t=await me(this.hass,t=>{this._lights={...this._lights,[t.config_id]:t}});e===this._lightsRequest&&this.isConnected?this._lightsUnsubscribe=t:t()}catch{}}_thumbLights(t){const e=this._lights[t.switch_id],i=this._sizes[t.blueprint_id];return e?.available&&e.leds.length&&i&&t.switch.valid_blueprint?j`<svg class="thumb-lights" viewBox="0 0 ${i[0]} ${i[1]}">
      ${W`${ye(t.switch.blueprint,e.leds,{height:i[1]})}`}
    </svg>`:Z}_pictureLoaded(t,e){const i=e.target;!this._sizes[t]&&i.naturalWidth&&(this._sizes={...this._sizes,[t]:[i.naturalWidth,i.naturalHeight]})}_room(t){return t.area?this.hass.areas?.[t.area]?.name||t.area:""}get _filteredSortedData(){let t=this._data;if(this._filter){const e=this._filter.toLowerCase();t=t.filter(t=>t.name.toLowerCase().includes(e)||t.description.toLowerCase().includes(e)||t.service.toLowerCase().includes(e)||t.type.toLowerCase().includes(e)||this._room(t).toLowerCase().includes(e)||Rt(t.switch).some(t=>t.toLowerCase().includes(e)))}const e=this._sortColumn,i="asc"===this._sortDirection?1:-1,s=t=>"area"===e?this._room(t).toLowerCase():String(t[e]||"").toLowerCase(),o=[...t].sort((t,o)=>"enabled"===e?((t.enabled?1:0)-(o.enabled?1:0))*i:s(t).localeCompare(s(o))*i);return this._groupByRoom?o.sort((t,e)=>{const i=this._room(t),s=this._room(e);return i||s?i?s?i.localeCompare(s):-1:1:0}):o}_saveSort(){localStorage.setItem("switchManagerSort",JSON.stringify({column:this._sortColumn,direction:this._sortDirection,groupByRoom:this._groupByRoom}))}_toggleGroupByRoom(){this._groupByRoom=!this._groupByRoom,this._saveSort()}_toggleSort(t){this._sortColumn===t?this._sortDirection="asc"===this._sortDirection?"desc":"asc":(this._sortColumn=t,this._sortDirection="asc"),this._saveSort()}_sortIcon(t){return this._sortColumn!==t?Z:j`<ha-svg-icon
      .path=${"asc"===this._sortDirection?"M7,15L12,10L17,15H7Z":"M7,10L12,15L17,10H7Z"}
    ></ha-svg-icon>`}_getOverflowItems(t){return[{path:t.enabled?"M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4M9,9V15H15V9":"M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M10,16.5L16,12L10,7.5V16.5Z",label:t.enabled?"Disable":"Enable",action:()=>this._toggleEnabled(t.switch_id,t.enabled)},{path:"M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",label:"Room",action:()=>this._showRoomDialog(t)},...t.switch.valid_blueprint?[{path:"M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z",label:"Change device",action:()=>this._changeDevice(t.switch_id)}]:[],{path:"M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z",label:"Duplicate",action:()=>this._duplicate(t.switch_id)},{path:"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",label:"Delete",action:()=>this._deleteConfirm(t),warning:!0}]}render(){const t=this._filteredSortedData;return j`
      <div class="toolbar">
        <ha-menu-button
          .hass=${this.hass}
          .narrow=${this.narrow}
        ></ha-menu-button>
        <div class="main-title">Switch Manager</div>
        <div class="version">v${this.panel.config.version}</div>
      </div>
      <div class="view ${this.narrow?"narrow":""}">
        <main>
          <div class="filters">
            <label class="search">
              <ha-svg-icon .path=${"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"}></ha-svg-icon>
              <input
                type="text"
                placeholder="Search"
                .value=${this._filter}
                @input=${t=>{this._filter=t.target.value}}
              />
            </label>
            <button
              class="group-toggle ${this._groupByRoom?"active":""}"
              aria-pressed=${this._groupByRoom?"true":"false"}
              @click=${()=>this._toggleGroupByRoom()}
            >
              Group by room
            </button>
          </div>
          <div class="table">
            <div class="thead">
              <div class="tr">
                <div class="th col-image"></div>
                <div
                  class="th col-name sortable"
                  @click=${()=>this._toggleSort("name")}
                >
                  Name ${this._sortIcon("name")}
                </div>
                ${this.narrow?Z:j`
                      <div
                        class="th col-room sortable"
                        @click=${()=>this._toggleSort("area")}
                      >
                        Room ${this._sortIcon("area")}
                      </div>
                      <div
                        class="th col-service sortable"
                        @click=${()=>this._toggleSort("service")}
                      >
                        Service ${this._sortIcon("service")}
                      </div>
                      <div
                        class="th col-type sortable"
                        @click=${()=>this._toggleSort("type")}
                      >
                        Type ${this._sortIcon("type")}
                      </div>
                    `}
                <div class="th col-actions"></div>
              </div>
            </div>
            <div class="tbody">
              ${0===t.length?j`<div class="empty">
                    ${this._error?this._error:this._loading?"Loading…":0===this._data.length?"No Switches configured":"No matches found"}
                  </div>`:t.map((e,i)=>j`
                      ${this._groupHeader(t,i)}
                      ${this._row(e)}
                    `)}
            </div>
          </div>
        </main>
        <div class="fab-container">
          <switch-manager-fab
            label="Add Switch"
            .path=${"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"}
            @click=${this._showBlueprintDialog}
          ></switch-manager-fab>
        </div>
      </div>
    `}_hasButtonIcons(t){const e=t.switch;return e.valid_blueprint&&e.blueprint.has_image&&e.blueprint.buttons.length>1&&e.buttons.some(t=>t.icon)}_thumbIcon(t){const e=t.switch;if(this._hasButtonIcons(t))return j`<switch-manager-button-icons
        compact
        .blueprint=${e.blueprint}
        .icons=${e.buttons.map(t=>t.icon)}
      ></switch-manager-button-icons>`;const i=e.valid_blueprint&&1===e.blueprint.buttons.length?e.buttons[0]?.icon:null;return i?j`<span class="thumb-icon"><ha-icon .icon=${i}></ha-icon></span>`:Z}_row(t){const e=[this._groupByRoom?"":this._room(t),t.type].filter(Boolean).join(" · ");return j`
      <div class="tr row-item" @click=${()=>this._editSwitch(t.switch_id)}>
        <div class="td col-image">
          <div class="thumb ${this._hasButtonIcons(t)?"large":""}">
            ${t.switch.valid_blueprint&&t.switch.blueprint.has_image?j`<img
                  alt=""
                  loading="lazy"
                  src="${$t(t.blueprint_id+".png")}"
                  @load=${e=>this._pictureLoaded(t.blueprint_id,e)}
                />`:j`<ha-svg-icon .path=${"M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z"}></ha-svg-icon>`}
            ${this._thumbLights(t)} ${this._thumbIcon(t)}
          </div>
        </div>
        <div class="td col-name">
          <span class="name-line">
            <span class="name-text">
              ${t.error?j`<span class="error">${t.name} (${t.error})</span>`:t.name}
            </span>
            ${t.enabled?Z:j`<span class="disabled-badge">Disabled</span>`}
          </span>
          ${t.description?j`<span class="description-text">${t.description}</span>`:Z}
          ${this.narrow&&e?j`<span class="meta-text">${e}</span>`:Z}
        </div>
        ${this.narrow?Z:j`
              <div class="td col-room">${this._room(t)}</div>
              <div class="td col-service">${t.service}</div>
              <div class="td col-type" title=${t.type}>${t.type}</div>
            `}
        <div class="td col-actions" @click=${t=>t.stopPropagation()}>
          <switch-manager-menu align="left">
            ${this._getOverflowItems(t).map(t=>j`
                <div
                  class="menu-item ${t.warning?"warning":""}"
                  @click=${t.action}
                >
                  <ha-svg-icon .path=${t.path}></ha-svg-icon>
                  ${t.label}
                </div>
              `)}
          </switch-manager-menu>
        </div>
      </div>
    `}_groupHeader(t,e){if(!this._groupByRoom)return Z;const i=this._room(t[e]);if(e>0&&this._room(t[e-1])===i)return Z;const s=t.filter(t=>this._room(t)===i).length;return j`<div class="group-header">
      ${i||"No room"} <span class="group-count">${s}</span>
    </div>`}_populateSwitches(){this.hass.callWS({type:kt("configs")}).then(t=>{const e=[];Object.values(t.configs).forEach(t=>{const i=t.valid_blueprint?t.blueprint:{id:t.blueprint,service:"",name:""};e.push({switch:t,blueprint_id:i.id,switch_id:t.id,error:t._error,enabled:t.enabled,name:t.name,service:i.service||"",type:i.name||"",area:t.area||"",description:t.description||"",actions:t.id})}),this._data=e,this._loading=!1,this._error="",this._watchLights()}).catch(t=>{this._loading=!1,this._error=t?.message||"Could not load switches"})}_editSwitch(t){St(yt(`edit/${t}`))}async _toggleEnabled(t,e){try{const i=await this.hass.callWS({type:kt("config/enabled"),enabled:!e,config_id:t});this._populateSwitches(),zt(this,"Switch "+(i.enabled?"Enabled":"Disabled"))}catch(t){zt(this,t.message)}}_showRoomDialog(t){Tt(this,"switch-manager-dialog-set-room",()=>Promise.resolve().then(function(){return li}),{config:t.switch,areas:this.hass.areas,update:e=>this._setRoom(t.switch_id,e.area)})}async _setRoom(t,e){try{await this.hass.callWS({type:kt("config/area"),config_id:t.toString(),area:e}),this._populateSwitches(),zt(this,"Room saved")}catch(t){zt(this,t.message)}}async _duplicate(t){try{const e=await this.hass.callWS({type:kt("config/duplicate"),config_id:t});zt(this,"Switch Duplicated"),St(yt(`edit/${e.config_id}`))}catch(t){zt(this,t.message)}}async _deleteConfirm(t){Tt(this,"switch-manager-dialog-confirm",()=>Promise.resolve().then(function(){return hi}),{title:"Delete switch?",text:`${t.name} will be permanently deleted.`,confirmText:"Delete",dismissText:"Cancel",confirm:()=>this._delete(t.switch_id),confirmation:!0,destructive:!0})}async _delete(t){try{await this.hass.callWS({type:kt("config/delete"),config_id:t.toString()}),this._populateSwitches(),zt(this,"Switch Deleted")}catch(t){zt(this,t.message)}}_changeDevice(t){Tt(this,"switch-manager-dialog-blueprint-selector",()=>Promise.resolve().then(function(){return Ae}),{onSelect:e=>St(yt(`change/${t}/${e.id}`))})}_showBlueprintDialog(){Tt(this,"switch-manager-dialog-blueprint-selector",()=>Promise.resolve().then(function(){return Ae}),{})}static{this.styles=[ke,Ce,xe,n`
      /* The same box as the picture, which is fitted inside the padding. */
      .thumb-lights {
        position: absolute;
        inset: 5px;
        width: calc(100% - 10px);
        height: calc(100% - 10px);
        overflow: visible;
        pointer-events: none;
      }
    `,n`
      .toolbar .version {
        font-size: 13px;
        opacity: 0.75;
        margin-right: 4px;
      }
      .filters {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }
      .search {
        flex: 1;
        min-width: 160px;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 44px;
        box-sizing: border-box;
        padding: 0 12px;
        border: 1px solid var(--divider-color);
        border-radius: 22px;
        background: var(--card-background-color);
        color: var(--secondary-text-color);
      }
      .search:focus-within {
        border-color: var(--primary-color);
      }
      .search ha-svg-icon {
        flex-shrink: 0;
        --mdc-icon-size: 20px;
        width: 20px;
        height: 20px;
      }
      .search input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: none;
        outline: none;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
      }
      .search input::placeholder {
        color: var(--secondary-text-color);
      }
      .group-toggle {
        height: 44px;
        padding: 0 16px;
        border: 1px solid var(--divider-color);
        border-radius: 22px;
        background: var(--card-background-color);
        color: var(--primary-color);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
      }
      .group-toggle.active {
        background: var(--primary-color);
        border-color: transparent;
        color: var(--text-primary-color, #fff);
      }

      /* The list card. No overflow clipping: the row menus hang out of it. */
      .table {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: var(--ha-card-border-radius, 12px);
      }
      .tr {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0 8px 0 12px;
      }
      .thead {
        border-bottom: 1px solid var(--divider-color);
      }
      .th {
        min-height: 40px;
        font-size: 12px;
        font-weight: 500;
        color: var(--secondary-text-color);
        display: flex;
        align-items: center;
        gap: 4px;
        user-select: none;
      }
      .th.sortable {
        cursor: pointer;
      }
      .th.sortable:hover {
        color: var(--primary-color);
      }
      .th ha-svg-icon {
        width: 16px;
        height: 16px;
        --mdc-icon-size: 16px;
      }
      .row-item {
        min-height: 72px;
        padding-top: 8px;
        padding-bottom: 8px;
        cursor: pointer;
      }
      .row-item + .row-item {
        border-top: 1px solid var(--divider-color);
      }
      .row-item:hover {
        background: var(--secondary-background-color);
      }
      .row-item:last-child {
        border-radius: 0 0 var(--ha-card-border-radius, 12px)
          var(--ha-card-border-radius, 12px);
      }
      .col-image {
        width: 56px;
        flex-shrink: 0;
      }
      /* One row with a large thumbnail widens the column, so names stay aligned. */
      .table:has(.thumb.large) .col-image {
        width: 112px;
        display: flex;
        justify-content: center;
      }
      .thumb.large {
        width: 112px;
        height: 112px;
      }
      .col-name {
        flex: 1;
        min-width: 0;
      }
      .col-name.td {
        display: flex;
        flex-direction: column;
        gap: 2px;
        overflow-wrap: anywhere;
      }
      .name-line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 8px;
      }
      .name-text {
        font-weight: 500;
      }
      .description-text,
      .meta-text {
        font-size: 13px;
        color: var(--secondary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .disabled-badge {
        font-size: 12px;
        padding: 1px 8px;
        border-radius: 12px;
        border: 1px solid var(--warning-color, #b26a00);
        color: var(--warning-color, #b26a00);
        white-space: nowrap;
      }
      .col-room,
      .col-service,
      .col-type {
        flex-shrink: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .td.col-room,
      .td.col-service,
      .td.col-type {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      .col-room,
      .col-service {
        width: 14%;
      }
      .col-type {
        width: 22%;
      }
      .col-actions {
        width: 48px;
        flex-shrink: 0;
        display: flex;
        justify-content: center;
      }
      .group-header {
        padding: 10px 16px 6px;
        border-top: 1px solid var(--divider-color);
        color: var(--primary-color);
        font-size: 13px;
        font-weight: 500;
      }
      .group-header:first-child {
        border-top: 0;
      }
      .group-count {
        margin-left: 4px;
        color: var(--secondary-text-color);
      }
      .error {
        color: var(--error-color, #db4437);
      }
      .empty {
        text-align: center;
        padding: 32px 16px;
        color: var(--secondary-text-color);
      }
      .fab-container {
        position: fixed;
        right: 0;
        bottom: 0;
        padding: 16px;
        padding-bottom: calc(16px + env(safe-area-inset-bottom));
        z-index: 1;
      }
    `]}};t([_t({attribute:!1})],De.prototype,"hass",void 0),t([_t({type:Boolean})],De.prototype,"narrow",void 0),t([_t({attribute:!1})],De.prototype,"panel",void 0),t([_t({attribute:!1})],De.prototype,"route",void 0),t([mt()],De.prototype,"_data",void 0),t([mt()],De.prototype,"_loading",void 0),t([mt()],De.prototype,"_error",void 0),t([mt()],De.prototype,"_filter",void 0),t([mt()],De.prototype,"_sortColumn",void 0),t([mt()],De.prototype,"_sortDirection",void 0),t([mt()],De.prototype,"_groupByRoom",void 0),t([mt()],De.prototype,"_lights",void 0),t([mt()],De.prototype,"_sizes",void 0),De=t([pt("switch-manager-index")],De);const Oe="skip",Ne=(t,e)=>`${t}:${e}`;function Be(t){const e=t.toLowerCase().trim().replace(/[_\s]+/g," ");return/^(press|single|single press|single click|short|short press|short release|click|pressed|press 1x)$/.test(e)?"press":/^(press 2x|double|double press|double click|double tap)$/.test(e)?"double":/^(press 3x|triple|triple press|triple click)$/.test(e)?"triple":/^(press 4x|quadruple|quadruple press)$/.test(e)?"quadruple":/^(press 5x|quintuple|quintuple press)$/.test(e)?"quintuple":/^(hold|long|long press|held|press and hold)$/.test(e)?"hold":/^(release|released|hold \(released\)|long \(released\)|long release|long press release|hold release)$/.test(e)?"release":/^(rotate|twist) (right|clockwise)$/.test(e)?"rotate right":/^(rotate|twist) (left|anti-?clockwise|counter-?clockwise)$/.test(e)?"rotate left":e}const ze=["on","off","up","down","left","right","toggle"],Te=[[["on","up"],["off","down"]],[["left"],["right"]]];function Re(t){if(!t)return[];const e=[t.conditions,...t.actions.filter(t=>["press","init"].includes(Be(t.title))).map(t=>t.conditions)],i=new Set;return e.forEach(t=>{const e=Array.isArray(t)?t.map(t=>String(t.value)):String(t||"").match(/'[^']*'|"[^"]*"/g)||[];e.forEach(t=>t.toLowerCase().split(/[^a-z]+/).forEach(t=>i.add(t)))}),ze.filter(t=>i.has(t))}function qe(t,e){const i=Re(t.buttons[e])[0],s=1===t.buttons.length?"Button":`Button ${e+1}`;return i?`${s} (${i})`:s}function Pe(t,e){const i=(t,e)=>t.some(t=>e.includes(t));return Te.some(([s,o])=>i(t,s)&&i(e,o)||i(t,o)&&i(e,s))}function Ie(t,e,i){const s={};if(i.forEach(t=>s[t.key]=""),t.id===e.id)return i.forEach(t=>{e.buttons[t.button]?.actions[t.action]&&(s[t.key]=t.key)}),s;const o=function(t,e,i){const s=new Map,o=new Set,r=(t,e)=>Re(t.buttons[e]),n=t=>{i.forEach(i=>{if(s.has(i))return;const r=e.buttons.findIndex((e,s)=>!o.has(s)&&t(i,s));r<0||(s.set(i,r),o.add(r))})},a=(i,s)=>r(t,i).filter(t=>r(e,s).includes(t)).length;return n((t,e)=>t===e&&a(t,e)>0),n((t,e)=>a(t,e)>0),n((i,s)=>i===s&&!Pe(r(t,i),r(e,s))),n((i,s)=>!Pe(r(t,i),r(e,s))),s}(t,e,[...new Set(i.map(t=>t.button))]),r=new Set,n=t=>{i.forEach(i=>{const n=o.get(i.button);if(s[i.key]||void 0===n)return;const a=e.buttons[n].actions.findIndex((e,s)=>!r.has(Ne(n,s))&&t(i.title,e.title));a<0||(s[i.key]=Ne(n,a),r.add(s[i.key]))})};return n((t,e)=>t.toLowerCase()===e.toLowerCase()),n((t,e)=>Be(t)===Be(e)),s}function Ue(t,e){const[i,s]=e.split(":").map(Number),o=t.buttons[i]?.actions[s]?.release_index;return null!=o}function je(t,e,i,s){const o=e.buttons.map(()=>null),r=(t,e)=>!(t>=o.length||o[t])&&(o[t]=e,!0),n=[];return t.buttons.forEach((t,e)=>{if(!t.icon)return;const o=i.filter(t=>t.button===e);if(!o.length)return void n.push([e,t.icon]);const a=new Map;o.forEach(t=>{const e=s[t.key];if(!e||e===Oe)return;const i=Number(e.split(":")[0]);a.set(i,(a.get(i)||0)+1)}),[...a.entries()].sort((t,e)=>e[1]-t[1]).some(([e])=>r(e,t.icon))}),n.forEach(([t,e])=>r(t,e)),o}const We=[{key:"on",title:"When on",fallback:{color:"white",brightness:100}},{key:"off",title:"When off",fallback:{off:!0}},{key:"unavailable",title:"Unavailable",fallback:{color:"red",brightness:30}}],Fe=[[1,"Solid"],[2,"Fast blink"],[3,"Slow blink"],[15,"Medium blink"],[4,"Pulse"],[5,"Chase"],[16,"Slow chase"],[17,"Fast chase"],[6,"Open and close"],[7,"Small to big"],[8,"Aurora"],[9,"Slow fall"],[10,"Medium fall"],[11,"Fast fall"],[12,"Slow rise"],[13,"Medium rise"],[14,"Fast rise"],[18,"Fast siren"],[19,"Slow siren"]],Ze=t=>1===t.length?t[0]:t;let Ke=class extends ht{constructor(){super(...arguments),this.buttonIndex=0,this.identifiers=[],this._labels={},this._watched={},this._asked=new Set,this._devices={}}connectedCallback(){super.connectedCallback(),this._asked.clear(),this.updateComplete.then(()=>this._loadLabels())}async _loadLabels(){try{const t=await this.hass.callWS({type:"config/label_registry/list"});this._labels=Object.fromEntries(t.map(t=>[t.label_id,t.name]))}catch{}}get _spec(){return this.blueprint.lights}render(){const t=this._spec.flash,e=this._spec.leds??[],i=e.findIndex(t=>t.button===this.buttonIndex),s=e.findIndex(t=>void 0===t.button),o=!!t?.buttons.some(t=>t.button===this.buttonIndex);return j`
      ${o?this._renderFlash():i>-1?this._renderIndicator(i):j`<p class="hint none">
              ${qe(this.blueprint,this.buttonIndex)} has no light of its own.
            </p>`}
      <section class="switch">
        <h3>Switch settings</h3>
        <p class="hint">For the whole switch, whichever button is selected.</p>
        ${t?this._renderFlashBrightness():j`${s>-1?this._renderBar(s):Z}${this._renderNight()}`}
      </section>
    `}_setFlash(t){const e={...this.lights?.flash,...t};e.colors&&!Object.keys(e.colors).length&&delete e.colors,void 0===e.brightness&&delete e.brightness;const i={...this.lights,flash:e};Object.keys(e).length||delete i.flash,this._emit(i)}_percent(t){return t?`${t}%`:"Off"}_renderFlash(){const t=this._spec.flash,e=this.buttonIndex,i=String(e),s=this.lights?.flash??{},o=s.colors?.[i]??"",r=this.reported,n=r?.colors[i],a=ge(this.saved,r).colors;return j`
      <details class="flash" open>
        <summary>
          <span>${qe(this.blueprint,e)} blink</span>
          <em>${o?Xt(o):"Not changed"}</em>
        </summary>
        <div class="body">
          <p class="hint">
            This remote has one small light at its top left. It blinks when a
            button is pressed; it cannot stay on or follow anything.
          </p>
          <div class="swatches">
            ${t.buttons.map(t=>{const i=s.colors?.[String(t.button)]??r?.colors[String(t.button)];return j`<span class="swatch ${t.button===e?"current":""}">
                <i style="border-color: ${i?_e[i]:"transparent"}"></i>
                ${qe(this.blueprint,t.button)}: ${i?Xt(i):"unknown"}
              </span>`})}
          </div>
          <div class="row">
            ${this._select("Blink color",o,[["","Leave as is"],...this._colors()],t=>{const e={...s.colors};t?e[i]=t:delete e[i],this._setFlash({colors:e})})}
          </div>
          <button
            class="add"
            ?disabled=${!(o||n)}
            @click=${()=>this.dispatchEvent(new CustomEvent("preview-flash",{detail:{button:e}}))}
          >
            Show blink on picture
          </button>
          ${r?j`<p class="hint status">
                Remote reports: ${n?Xt(n):"unknown color"}.
              </p>`:j`<p class="hint status">
                Nothing is known from the remote yet: save the switch with its
                identifier, and check it is in Z-Wave JS.
              </p>`}
          ${this._renderUnsent(s.colors?.[i]!==this.saved?.colors?.[i],a.map(([t,e])=>`${qe(this.blueprint,Number(t))} ${Xt(e)}`))}
        </div>
      </details>
    `}_renderFlashBrightness(){const t=this.lights?.flash?.brightness,e=this.reported,i=ge(this.saved,e).brightness;return j`
      <details class="brightness">
        <summary>
          <span>Blink brightness</span>
          <em>${void 0!==i?"Waiting for the remote":void 0===t?"Not changed":this._percent(t)}</em>
        </summary>
        <div class="body">
          <div class="row">
            ${this._select("Brightness (whole remote)",t??"",[["","Leave as is"],...this._spec.levels.map(t=>[t,this._percent(t)])],t=>this._setFlash({brightness:""===t?void 0:Number(t)}))}
          </div>
          ${e?j`<p class="hint status">
                Remote reports: ${null===e.brightness?"unknown":this._percent(e.brightness)}.
              </p>`:Z}
          ${this._renderUnsent(!!e&&t!==this.saved?.brightness,void 0===i?[]:[`brightness ${this._percent(i)}`])}
        </div>
      </details>
    `}_renderUnsent(t,e){return j`
      ${t?j`<p class="hint unsaved">Save to apply your change.</p>`:Z}
      ${e.length?j`<p class="hint pending">
            Waiting for the remote: ${e.join(", ")}. A change applies when
            the remote next wakes (on its own schedule, or when you wake it as
            its manual describes).
          </p>`:Z}
    `}_led(t){return this.lights?.leds?.[t]??{}}_renderIndicator(t){const e=this._led(t),i=te(e),[s,o]=(r=this.hass,(n=e).target?le(r,n):["On","Off"]);var r,n;const a=se(e.active),l=e.rows??[],c=t=>t.map(t=>he(this.hass,e,t)).join(" or "),h={on:`When ${a.length?c(a):s.toLowerCase()}`,off:a.length||l.length?"Otherwise":`When ${o.toLowerCase()}`,unavailable:"Unavailable"},d=i=>{const s=We.find(t=>t.key===i);return this._row(h[i],e[i]??s.fallback,"Light off",e=>this._setLed(t,{[i]:e}))};return j`
      <details class="indicator" open>
        <summary>
          <span>${qe(this.blueprint,this.buttonIndex)} light</span>
          <em>${i?`Follows ${ue(this.hass,e,this._labels)}`:"Not controlled"}</em>
        </summary>
        <div class="body">
          ${this._source("Follow",e,"lights",i=>this._setLed(t,{...i,...te(e)&&de(e)!==de({...e,...i})?{active:void 0,rows:void 0}:{}}))}
          ${e.target?j`<p class="hint">
                A state counts if any of them is in it. Unavailable only if all
                of them are.
              </p>`:Z}
          ${i?j`
                <div class="block">
                  ${this._states("Which states count as on",e,a,e=>this._setLed(t,{active:e.length?e:void 0}))}
                  ${a.length?Z:j`<p class="hint">
                        Left empty, anything that is not off, closed or locked.
                      </p>`}
                  ${d("on")}
                </div>
                ${l.map((i,s)=>{const o=se(i.state),r=e=>this._setLed(t,{rows:l.map((t,i)=>i===s?{...t,...e}:t)});return j`<div class="block extra">
                    <div class="head">
                      <strong>${o.length?`When ${c(o)}`:"Choose a state"}</strong>
                      <button
                        class="remove"
                        aria-label="Remove state ${s+1}"
                        @click=${()=>this._setLed(t,{rows:l.filter((t,e)=>e!==s)})}
                      >
                        ✕
                      </button>
                    </div>
                    ${this._states("State",e,o,t=>r({state:t}))}
                    ${this._row("Color",i,"Light off",e=>this._setLed(t,{rows:l.map((t,i)=>i===s?{state:t.state,...e}:t)}),!1,`State ${s+1}`)}
                  </div>`})}
                <button
                  class="add"
                  @click=${()=>this._setLed(t,{rows:[...l,{state:[],color:"red",brightness:100}]})}
                >
                  Add another state
                </button>
                ${d("off")} ${d("unavailable")}
              `:j`<p class="hint">
                Pick an entity, a room, a floor, a device or a label to have this
                light show its state. Without one the light is left alone.
              </p>`}
        </div>
      </details>
    `}_renderBar(t){const e=this._led(t),i=e.alerts??[],s=[e.on,e.off].some(Boolean)||i.length,o=this._spec.leds[t].name??"LED bar";return j`
      <details class="bar">
        <summary>
          <span>${o}</span>
          <em>${s?i.length?`${i.length} notification${i.length>1?"s":""}`:"Custom colors":"Not controlled"}</em>
        </summary>
        <div class="body">
          ${this._row("Dimmer on",e.on,"Leave as is",e=>this._setLed(t,{on:e}),!0)}
          ${this._row("Dimmer off",e.off,"Leave as is",e=>this._setLed(t,{off:e}),!0)}
          ${void 0===this._spec.leds[t].effect?Z:j`
                <h4>Notifications</h4>
                <p class="hint">
                  Change the whole bar's color while something is true, for
                  example red while a door is open.
                  ${i.length>1?"If several are true, the one highest in this list shows.":""}
                </p>
                ${i.map((e,s)=>this._renderAlert(t,i,e,s))}
                <button
                  class="add"
                  @click=${()=>this._setLed(t,{alerts:[...i,{state:"on",color:"red",brightness:100,effect:1}]})}
                >
                  Add notification
                </button>
              `}
        </div>
      </details>
    `}_renderAlert(t,e,i,s){const o=i=>this._setLed(t,{alerts:e.map((t,e)=>e===s?{...t,...i}:t)}),r=se(i.state??"on"),n=r.map(t=>he(this.hass,i,t)).join(" or "),a=i.effect??1,l=String(i.color??"red"),c=Fe.find(([t])=>t===a)?.[1]??"Solid";return j`
      <div class="alert">
        <div class="head">
          <span class="dot" style="background: ${_e[l]??l}"></span>
          <strong>
            ${te(i)?r.length?`${Xt(l)}, ${c.toLowerCase()}, while ${ue(this.hass,i,this._labels)} is ${n}`:"Choose a state":"New notification: choose what to watch"}
          </strong>
          <button
            class="remove"
            aria-label="Remove notification ${s+1}"
            @click=${()=>this._setLed(t,{alerts:e.filter((t,e)=>e!==s)})}
          >
            ✕
          </button>
        </div>
        ${this._source("When this",i,"doors",t=>o({...t,state:Ze(pe(i,{...i,...t},r))}))}
        ${this._states("Is",i,r,t=>o({state:Ze(t)}))}
        <div class="row alert-look">
          ${this._select("Bar color",l,this._colors(),t=>o({color:t}))}
          ${this._select("Effect",a,Fe,t=>o({effect:Number(t)}))}
          ${this._select("Brightness",i.brightness??100,this._levels(100,!1),t=>o({brightness:Number(t)}))}
        </div>
      </div>
    `}_renderNight(){const t=this.lights?.night??{},e=e=>{const i={...t,...e};for(const t of Object.keys(i))void 0===i[t]&&delete i[t];this._emit({...this.lights,night:i.entity?i:null})};return j`
      <details class="night">
        <summary>
          <span>Night</span>
          <em>${t.entity?`When ${ne(this.hass,t.entity)} is on`:"Not set"}</em>
        </summary>
        <div class="body">
          ${this._entity("Night entity",t.entity,i=>e(i?{entity:i,off:!t.entity||t.off}:{entity:i}))}
          <p class="hint">
            While this entity is on (or a sun is below the horizon).
            Notifications are not dimmed.
          </p>
          ${t.entity?j`<div class="row night-look">
                ${this._select("At night",t.off?"off":"dim",[["off","Lights off"],["dim","Change the look"]],t=>e({off:"off"===t||void 0}))}
                ${t.off?Z:j`
                      ${this._select("Color",t.color??"",[["","Same"],...this._colors()],t=>e({color:t||void 0}))}
                      ${this._select("Brightness",t.brightness??"",[["","Same"],...this._levels(t.brightness,!1)],t=>e({brightness:""===t?void 0:Number(t)}))}
                    `}
              </div>`:Z}
        </div>
      </details>
    `}_row(t,e,i,s,o=!1,r=t){const n=!e||e.off?"":e.color??"white",a=e?.brightness??(o?33:100);return j`
      <div class="row state">
        <span class="title">${t}</span>
        ${this._select(`${r} color`,n,[["",i],...this._colors()],t=>{s(""===t?o?void 0:{off:!0}:{color:t,brightness:""!==n||o?a:100})},!0)}
        ${""===n?Z:this._select(`${r} brightness`,a,this._levels(a,o),t=>s({color:n,brightness:Number(t)}),!0)}
      </div>
    `}_colors(){return this._spec.colors.map(t=>[t,Xt(t)])}_levels(t,e){const i=new Set(this._spec.levels.filter(t=>e||t>0));return void 0!==t&&i.add(t),[...i].sort((t,e)=>e-t).map(t=>[t,`${t}%`])}_select(t,e,i,s,o=!1){return j`<label class="grow">
      ${o?Z:j`<span>${t}</span>`}
      <select
        aria-label=${t}
        @change=${t=>s(t.target.value)}
      >
        ${i.map(([t,i])=>j`<option value=${t} .selected=${String(t)===String(e)}>${i}</option>`)}
      </select>
    </label>`}_entity(t,e,i){return j`<ha-selector
      .hass=${this.hass}
      .selector=${{entity:{}}}
      .required=${!1}
      .label=${t}
      .value=${e||void 0}
      @value-changed=${t=>{t.stopPropagation();const s=t.detail.value||void 0;s!==(e||void 0)&&i(s)}}
    ></ha-selector>`}_states(t,e,i,s){if(!te(e))return Z;if(e.entity&&!e.target)return j`<ha-selector
        class="states"
        .hass=${this.hass}
        .selector=${{state:{entity_id:e.entity,multiple:!0}}}
        .required=${!1}
        .label=${t}
        .value=${i}
        @value-changed=${t=>{t.stopPropagation();const e=se(t.detail.value).filter(Boolean);e.join()!==i.join()&&s(e)}}
      ></ha-selector>`;const o=function(t,e){const i=ie(e)?ce[e.kind??"lights"]:[...new Set((e.target?.entity_id??[]).flatMap(t=>Qt[t.split(".")[0]]??["on","off"]))];return i.map(i=>[i,he(t,e,i)])}(this.hass,e);for(const t of i)o.some(([e])=>e===t)||o.push([t,he(this.hass,e,t)]);return j`<div class="states">
      <span class="label">${t}</span>
      <div class="chips" role="group" aria-label=${t}>
        ${o.map(([t,e])=>j`<button
            class="chip"
            aria-pressed=${i.includes(t)?"true":"false"}
            @click=${()=>s(i.includes(t)?i.filter(e=>e!==t):[...i,t])}
          >
            ${e}
          </button>`)}
        <input
          type="text"
          aria-label="Other state"
          placeholder="Other state…"
          @change=${t=>{const e=t.target,o=e.value.trim();e.value="",o&&!i.includes(o)&&s([...i,o])}}
        />
      </div>
    </div>`}_renderDevice(t,e,i,s){const o=this._devices[e];if(!o)return this._asked.has(e)||(this._asked.add(e),this.hass.callWS({type:kt("lights/device_entities"),device_id:e}).then(t=>this._devices={...this._devices,[e]:t.entities},()=>this._asked.delete(e))),Z;const r=this.hass,n=r.devices?.[e]?.name_by_user??r.devices?.[e]?.name??"this device",a=o=>s(function(t,e,i,s){const o=oe(t)??{};return re({...o,device_id:(o.device_id??[]).filter(t=>t!==e),entity_id:[...new Set([...o.entity_id??[],i])]},s)}(t,e,o,i));return 1===o.length&&queueMicrotask(()=>a(o[0])),j`<div class="device-choice">
      <p class="hint">
        ${o.length?`Which part of ${n} should be watched?`:`${n} has nothing that can be watched.`}
      </p>
      ${o.map(t=>{const e=r.states?.[t];return j`<button class="choice" @click=${()=>a(t)}>
          <span>${ne(this.hass,t)}</span>
          <em>${e?ae(this.hass,t,e.state):t.split(".")[0]}</em>
        </button>`})}
    </div>`}_source(t,e,i,s){const o=e.kind??i,r=oe(e);return j`
      <div class="source">
        <span class="label">${t}</span>
        <ha-selector
          .hass=${this.hass}
          .selector=${{target:{}}}
          .required=${!1}
          .value=${r}
          @value-changed=${t=>{t.stopPropagation();const e=re(t.detail.value,o);JSON.stringify(oe(e))===JSON.stringify(r)||s(e)}}
        ></ha-selector>
      </div>
      ${(e.target?.device_id??[]).map(t=>this._renderDevice(e,t,o,s))}
      ${ie(e)?j`<div class="row">
              ${this._select("Which things there",o,Object.entries(Gt).map(([t,e])=>[t,e[0]]),t=>s({...re(r,t)}))}
            </div>
            ${this._renderWatched(e,o)}`:Z}
    `}_renderWatched(t,e){const i={type:kt("lights/watched"),target:t.target,kind:e,blueprint_id:this.blueprint.id,identifiers:this.identifiers},s=JSON.stringify(i);this._asked.has(s)||(this._asked.add(s),this.hass.callWS(i).then(t=>this._watched={...this._watched,[s]:t.entities},()=>this._asked.delete(s)));const o=this._watched[s];if(!o)return Z;const r=o.slice(0,4).map(t=>ne(this.hass,t)).join(", ");return j`<p class="hint watched">
      ${o.length?`Watching ${o.length}: ${r}${o.length>4?"…":""}`:"Nothing of this kind there, so it reads as unavailable."}
    </p>`}_setLed(t,e){const i={...this._led(t),...e};for(const t of Object.keys(i)){const e=i[t];(void 0===e||Array.isArray(e)&&!e.length)&&delete i[t]}const s=void 0!==this._spec.leds[t].button,o={...this.lights?.leds};!Object.keys(i).length||s&&!te(i)?delete o[t]:o[t]=i,this._emit({...this.lights,leds:o})}_emit(t){t.night||delete t.night,this.dispatchEvent(new CustomEvent("lights-changed",{detail:{lights:t}}))}static{this.styles=n`
    :host {
      display: block;
      margin: 0 12px 12px;
    }
    details {
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 10px;
      margin-top: 8px;
    }
    summary {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
      padding: 0 12px;
      cursor: pointer;
      font-weight: 500;
      list-style: none;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary::after {
      content: "▾";
      color: var(--secondary-text-color);
    }
    details[open] summary::after {
      content: "▴";
    }
    summary em {
      flex: 1;
      min-width: 0;
      padding: 4px 0;
      overflow-wrap: anywhere;
      text-align: right;
      font-style: normal;
      font-weight: 400;
      font-size: 14px;
      color: var(--secondary-text-color);
    }
    .body {
      padding: 0 12px 12px;
    }
    ha-selector {
      display: block;
    }
    .source .label {
      display: block;
      margin-top: 8px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
    .row.state {
      flex-wrap: nowrap;
      align-items: center;
    }
    .title {
      flex: 0 0 104px;
      font-size: 14px;
    }
    .grow {
      flex: 1 1 96px;
      min-width: 0;
    }
    label > span {
      display: block;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    select,
    input {
      width: 100%;
      min-height: 40px;
      box-sizing: border-box;
      padding: 6px 8px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
    }
    button {
      min-height: 40px;
      padding: 6px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      cursor: pointer;
    }
    .add {
      margin-top: 8px;
    }
    .add[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      margin-top: 10px;
      font-size: 13px;
    }
    .swatch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .swatch.current {
      font-weight: 600;
    }
    /* A hollow ring: a sample of the color, not a light that is on. */
    .swatch i {
      width: 9px;
      height: 9px;
      border: 4px solid;
      border-radius: 50%;
      background: #2b2e33;
    }
    .hint.pending {
      color: var(--warning-color, #ffa600);
    }
    .block.extra {
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 10px;
      padding: 8px 10px 10px;
      margin-top: 10px;
    }
    .states {
      display: block;
      margin-top: 8px;
    }
    .states .label {
      display: block;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 4px;
    }
    .chip {
      color: var(--primary-text-color);
      border-radius: 20px;
    }
    .chip[aria-pressed="true"] {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .chips input {
      flex: 1 1 130px;
      width: auto;
    }
    .choice {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      margin-top: 6px;
      text-align: left;
    }
    .choice em {
      font-style: normal;
      color: var(--secondary-text-color);
    }
    .alert {
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 10px;
      padding: 8px 10px 10px;
      margin-top: 10px;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .head strong {
      flex: 1;
      min-width: 0;
      font-weight: 500;
      font-size: 14px;
    }
    .dot {
      flex: 0 0 14px;
      height: 14px;
      border-radius: 50%;
      border: 1px solid rgba(127, 127, 127, 0.6);
    }
    h4 {
      margin: 16px 0 0;
    }
    .switch {
      margin-top: 16px;
      padding-top: 12px;
      border-top: 2px solid var(--divider-color, rgba(127, 127, 127, 0.3));
    }
    .switch h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 500;
    }
    /* A long choice gets the line to itself rather than being cut off. */
    .night-look .grow:first-child {
      flex-basis: 100%;
    }
    .alert-look .grow {
      flex-basis: 150px;
    }
    @media (max-width: 500px) {
      .row.state {
        flex-wrap: wrap;
      }
      .row.state .title {
        flex-basis: 100%;
      }
    }
    .hint {
      margin: 6px 0 0;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
  `}};t([_t({attribute:!1})],Ke.prototype,"hass",void 0),t([_t({attribute:!1})],Ke.prototype,"blueprint",void 0),t([_t({attribute:!1})],Ke.prototype,"lights",void 0),t([_t({type:Number})],Ke.prototype,"buttonIndex",void 0),t([_t({attribute:!1})],Ke.prototype,"identifiers",void 0),t([_t({attribute:!1})],Ke.prototype,"reported",void 0),t([_t({attribute:!1})],Ke.prototype,"saved",void 0),t([mt()],Ke.prototype,"_labels",void 0),t([mt()],Ke.prototype,"_watched",void 0),t([mt()],Ke.prototype,"_devices",void 0),Ke=t([pt("switch-manager-lights")],Ke);const Je=It(class extends Ut{constructor(t){if(super(t),t.type!==Pt||"class"!==t.name||t.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(t){return" "+Object.keys(t).filter(e=>t[e]).join(" ")+" "}update(t,[e]){if(void 0===this.st){this.st=new Set,void 0!==t.strings&&(this.nt=new Set(t.strings.join(" ").split(/\s/).filter(t=>""!==t)));for(const t in e)e[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(e)}const i=t.element.classList;for(const t of this.st)t in e||(i.remove(t),this.st.delete(t));for(const t in e){const s=!!e[t];s===this.st.has(t)||this.nt?.has(t)||(s?(i.add(t),this.st.add(t)):(i.remove(t),this.st.delete(t)))}return F}});let Ge=class extends ht{constructor(){super(...arguments),this.index=0,this._left=!1,this._right=!1,this._observer=new ResizeObserver(()=>{this._reveal(),this._overflow()})}disconnectedCallback(){this._observer.disconnect(),this._observed=void 0,super.disconnectedCallback()}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}updated(t){const e=this.tabs??void 0;e!==this._observed&&(this._observer.disconnect(),this._observed=e,e&&this._observer.observe(e)),(t.has("index")||t.has("blueprint_actions"))&&this._reveal(),this._overflow()}_reveal(){const t=this.tabs,e=t?.querySelector(".selected");if(!t||!e||!t.clientWidth)return;const i=t.getBoundingClientRect(),s=e.getBoundingClientRect();s.left<i.left+40?t.scrollLeft-=i.left+40-s.left:s.right>i.right-40&&(t.scrollLeft+=s.right-i.right+40)}_overflow(){const t=this.tabs;t&&(this._left=t.scrollLeft>1,this._right=t.scrollLeft+t.clientWidth<t.scrollWidth-1)}_page(t){this.tabs?.scrollBy({left:t*this.tabs.clientWidth*.6,behavior:"smooth"})}render(){return!this.blueprint_actions||this.blueprint_actions.length<=1?j``:j`
      <div class="strip">
      ${this._left?j`<button class="more left" aria-label="Show earlier actions" @click=${()=>this._page(-1)}>‹</button>`:""}
      ${this._right?j`<button class="more right" aria-label="Show more actions" @click=${()=>this._page(1)}>›</button>`:""}
      <div class="tabs" role="tablist" @scroll=${this._overflow}>
        ${this.blueprint_actions.map((t,e)=>{const i=this.config_actions?.[e]?.sequence?.length||0;return j`
            <button
              class="tab ${e===this.index?"selected":""}"
              role="tab"
              index="${e}"
              @click=${()=>this._select(e)}
            >
              <span class="title">${t.title}</span>
              ${i?j`<span class="chip">${i}</span>`:""}
              ${"init"===t.title?j`<ha-svg-icon
                    class="init-icon"
                    .path=${"M7,8L2.5,12L7,16V8M17,8V16L21.5,12L17,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z"}
                  ></ha-svg-icon>`:""}
            </button>
          `})}
      </div>
      </div>
    `}flash(t){const e=this.tabs?.querySelector(`[index="${t}"]`);e&&(e.removeAttribute("feedback"),e.setAttribute("feedback",""),setTimeout(()=>e.removeAttribute("feedback"),1e3))}_select(t){this.dispatchEvent(new CustomEvent("changed",{detail:{index:t}}))}static{this.styles=n`
    @keyframes feedback {
      to {
        border-color: #00e903;
        color: #00e903;
      }
    }
    :host {
      display: block;
    }
    .strip {
      position: relative;
      border-top: 1px solid var(--divider-color);
    }
    .tabs {
      display: flex;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      padding: 0 8px;
    }
    .tabs::-webkit-scrollbar {
      display: none;
    }
    /* Centred when they fit, and still reachable from the start when not. */
    .tab:first-child {
      margin-left: auto;
    }
    .tab:last-child {
      margin-right: auto;
    }
    .more {
      position: absolute;
      top: 0;
      bottom: 0;
      z-index: 1;
      width: 40px;
      border: none;
      padding: 0;
      font-size: 26px;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .more.left {
      left: 0;
      text-align: left;
      padding-left: 8px;
      background: linear-gradient(to right, var(--card-background-color) 55%, transparent);
    }
    .more.right {
      right: 0;
      text-align: right;
      padding-right: 8px;
      background: linear-gradient(to left, var(--card-background-color) 55%, transparent);
    }
    .tab {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 48px;
      padding: 8px 20px;
      background: none;
      border: none;
      border-bottom: 3px solid transparent;
      color: var(--secondary-text-color);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
    }
    .title::first-letter {
      text-transform: uppercase;
    }
    .title {
      display: inline-block;
    }
    .tab.selected {
      border-bottom-color: var(--primary-color);
      color: var(--primary-color);
    }
    .tab[feedback] {
      animation: 0.4s feedback;
      animation-iteration-count: 2;
      animation-direction: alternate;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      box-sizing: border-box;
      border-radius: 10px;
      font-size: 12px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .init-icon {
      --mdc-icon-size: 18px;
      width: 18px;
      height: 18px;
    }
    @media (max-width: 700px) {
      .tab {
        padding: 8px 14px;
      }
    }
  `}};t([_t({attribute:!1})],Ge.prototype,"hass",void 0),t([_t({attribute:!1})],Ge.prototype,"blueprint_actions",void 0),t([_t({attribute:!1})],Ge.prototype,"config_actions",void 0),t([_t({type:Number,reflect:!0})],Ge.prototype,"index",void 0),t([bt(".tabs")],Ge.prototype,"tabs",void 0),t([mt()],Ge.prototype,"_left",void 0),t([mt()],Ge.prototype,"_right",void 0),Ge=t([pt("switch-manager-button-actions")],Ge);let Qe=class extends ht{constructor(){super(...arguments),this.narrow=!1,this.disabled=!1,this.sequence=[],this.button_index=0,this.action_index=0,this.is_new=!0,this._is_yaml=!1,this._dirty=!1,this._debug=!1,this._block_save=!1,this._lightStates=[],this._lightsRequest=0,this._view="actions",this._iconOpen=!1,this._blinks=0,this._loadedKey="",this._showRoomDialog=()=>{Tt(this,"switch-manager-dialog-set-room",()=>Promise.resolve().then(function(){return li}),{config:this.config,areas:this.hass.areas,update:t=>{this.config.area=t.area,this._dirty=!0,this.requestUpdate()}})}}get isDirty(){return this._dirty&&!this._loadError}render(){if(!this.config)return j`
        <div class="toolbar">
          ${this._renderBackButton()}
          <div class="main-title">Switch Manager</div>
        </div>
        <div class="state-message">
          ${this._loadError?j`<ha-alert alert-type="error">${this._loadError}</ha-alert>`:"Loading…"}
        </div>
      `;const t=!!this.config._error,e=this.blueprint?.lights?this._view:"actions";return j`
      <div class="toolbar">
        ${this._renderBackButton()}
        <div class="main-title">${this.config.name}</div>
        <switch-manager-menu align="left">
          <div
            class="menu-item"
            ?disabled=${!this.config||t}
            @click=${()=>this._showIdentifierAutoDiscoveryDialog()}
          >
            <ha-svg-icon .path=${"M10 7V9H9V15H10V17H6V15H7V9H6V7H10M16 7C17.11 7 18 7.9 18 9V15C18 16.11 17.11 17 16 17H12V7M16 9H14V15H16V9Z"}></ha-svg-icon>
            Identifier
          </div>
          <div class="menu-item" @click=${()=>this._showRenameDialog()}>
            <ha-svg-icon .path=${"M18,17H10.5L12.5,15H18M6,17V14.5L13.88,6.65C14.07,6.45 14.39,6.45 14.59,6.65L16.35,8.41C16.55,8.61 16.55,8.92 16.35,9.12L8.47,17M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z"}></ha-svg-icon>
            Rename & describe
          </div>
          <div class="menu-item" @click=${this._showRoomDialog}>
            <ha-svg-icon .path=${"M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z"}></ha-svg-icon>
            Room
          </div>
          <div class="menu-item" @click=${this._rotate}>
            <ha-svg-icon .path=${"M16.89,15.5L18.31,16.89C19.21,15.73 19.76,14.39 19.93,13H17.91C17.77,13.87 17.43,14.72 16.89,15.5M13,17.9V19.92C14.39,19.75 15.74,19.21 16.9,18.31L15.46,16.87C14.71,17.41 13.87,17.76 13,17.9M19.93,11C19.76,9.61 19.21,8.27 18.31,7.11L16.89,8.53C17.43,9.28 17.77,10.13 17.91,11M15.55,5.55L11,1V4.07C7.06,4.56 4,7.92 4,12C4,16.08 7.05,19.44 11,19.93V17.91C8.16,17.43 6,14.97 6,12C6,9.03 8.16,6.57 11,6.09V10L15.55,5.55Z"}></ha-svg-icon>
            Rotate
          </div>
          <div
            class="menu-item"
            ?disabled=${!this.config||t}
            @click=${this._showVariablesEditorDialog}
          >
            <ha-svg-icon .path=${"M8,3A2,2 0 0,0 6,5V9A2,2 0 0,1 4,11H3V13H4A2,2 0 0,1 6,15V19A2,2 0 0,0 8,21H10V19H8V14A2,2 0 0,0 6,12A2,2 0 0,0 8,10V5H10V3M16,3A2,2 0 0,1 18,5V9A2,2 0 0,0 20,11H21V13H20A2,2 0 0,0 18,15V19A2,2 0 0,1 16,21H14V19H16V14A2,2 0 0,1 18,12A2,2 0 0,1 16,10V5H14V3H16Z"}></ha-svg-icon>
            Variables
          </div>
          <div
            class="menu-item"
            ?disabled=${!this.config||t}
            @click=${this._showCopyFromDialog}
          >
            <ha-svg-icon .path=${"M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"}></ha-svg-icon>
            Copy From
          </div>
          <div
            class="menu-item"
            ?disabled=${this.is_new||!this.config.valid_blueprint}
            @click=${this._changeDevice}
          >
            <ha-svg-icon .path=${"M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z"}></ha-svg-icon>
            Change device
          </div>
          <div
            class="menu-item"
            ?disabled=${!this.config||this.is_new||t}
            @click=${this._toggleEnabled}
          >
            <ha-svg-icon .path=${"M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4M9,9V15H15V9"}></ha-svg-icon>
            ${this.config?.enabled?"Disable":"Enable"}
          </div>
          <div class="menu-divider"></div>
          <div
            class="menu-item"
            ?disabled=${!this.config||this.is_new||t}
            @click=${this._toggleDebug}
          >
            <ha-svg-icon .path=${"M14,12H10V10H14M14,16H10V14H14M20,8H17.19C16.74,7.22 16.12,6.55 15.37,6.04L17,4.41L15.59,3L13.42,5.17C12.96,5.06 12.5,5 12,5C11.5,5 11.04,5.06 10.59,5.17L8.41,3L7,4.41L8.62,6.04C7.88,6.55 7.26,7.22 6.81,8H4V10H6.09C6.04,10.33 6,10.66 6,11V12H4V14H6V15C6,15.34 6.04,15.67 6.09,16H4V18H6.81C7.85,19.79 9.78,21 12,21C14.22,21 16.15,19.79 17.19,18H20V16H17.91C17.96,15.67 18,15.34 18,15V14H20V12H18V11C18,10.66 17.96,10.33 17.91,10H20V8Z"}></ha-svg-icon>
            Debug
          </div>
          <div class="menu-divider"></div>
          <div
            class="menu-item ${Je({warning:!this.is_new})}"
            ?disabled=${this.is_new}
            @click=${this._deleteConfirm}
          >
            <ha-svg-icon .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}></ha-svg-icon>
            Delete
          </div>
        </switch-manager-menu>
      </div>

      <div class="view">
        <main>
          ${this._errors?j`
                <ha-alert alert-type="error">
                  ${this._errors}
                  ${this.config.is_mismatch?j`<button slot="action" class="alert-action" @click=${this._fixMismatch}>Fix</button>`:""}
                </ha-alert>
              `:""}
          ${this.config.enabled?"":j`
                <ha-alert alert-type="info">
                  Switch is disabled
                  <button slot="action" class="alert-action" @click=${this._toggleEnabled}>Enable</button>
                </ha-alert>
              `}
          ${t?Z:j`
                <ha-card outlined class="device">
                  <div class="device-title">
                    <div class="device-name">${this.blueprint?.name}</div>
                    <div class="device-service">${this.blueprint?.service}</div>
                  </div>
                  <div id="switch-image" rotate="${this.config.rotate}">
                    ${!this.blueprint||this.blueprint?.has_image?j`<svg id="switch-svg"></svg>`:j`<ha-svg-icon .path=${"M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z"}></ha-svg-icon>`}
                    ${this.blueprint?.has_image?j`<switch-manager-button-icons
                          .blueprint=${this.blueprint}
                          .icons=${this.config.buttons.map(t=>t.icon)}
                          .rotate=${this.config.rotate||0}
                        ></switch-manager-button-icons>`:""}
                  </div>
                  ${this._renderButtonHead()}
                  ${this.blueprint?.lights?this._renderViews(e):Z}
                  ${this.blueprint?.lights?j`<switch-manager-lights
                        ?hidden=${"lights"!==e}
                        .hass=${this.hass}
                        .blueprint=${this.blueprint}
                        .lights=${this.config.lights}
                        .buttonIndex=${this.button_index}
                        .identifiers=${Rt(this.config)}
                        .reported=${this._flashState}
                        .saved=${this._savedFlash}
                        @preview-flash=${t=>this._blinkButton(t.detail.button,this.config?.lights?.flash?.colors?.[t.detail.button])}
                        @lights-changed=${this._lightsChanged}
                      ></switch-manager-lights>`:Z}
                  <switch-manager-button-actions
                    ?hidden=${"actions"!==e}
                    .hass=${this.hass}
                    .blueprint_actions=${this.blueprint?.buttons[this.button_index]?.actions}
                    .config_actions=${this.config.buttons[this.button_index]?.actions}
                    .index=${this.action_index}
                    @changed=${this._actionChanged}
                  ></switch-manager-button-actions>
                </ha-card>

                <ha-card outlined class="sequence" ?hidden=${"actions"!==e}>
                  <div id="sequence-container">
                    <div class="header">
                      <h2 id="sequence-heading" class="name">Sequence</h2>
                      <switch-manager-menu align="left">
                      <div class="menu-item" @click=${this._toggleYaml}>
                        <ha-svg-icon .path=${this._is_yaml?"M21 13.1C20.9 13.1 20.7 13.2 20.6 13.3L19.6 14.3L21.7 16.4L22.7 15.4C22.9 15.2 22.9 14.8 22.7 14.6L21.4 13.3C21.3 13.2 21.2 13.1 21 13.1M19.1 14.9L13 20.9V23H15.1L21.2 16.9L19.1 14.9M21 3H13V9H21V3M19 7H15V5H19V7M13 18.06V11H21V11.1C20.24 11.1 19.57 11.5 19.19 11.89L18.07 13H15V16.07L13 18.06M11 3H3V13H11V3M9 11H5V5H9V11M11 20.06V15H3V21H11V20.06M9 19H5V17H9V19Z":"M8,12H16V14H8V12M10,20H6V4H13V9H18V12.1L20,10.1V8L14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H10V20M8,18H12.1L13,17.1V16H8V18M20.2,13C20.3,13 20.5,13.1 20.6,13.2L21.9,14.5C22.1,14.7 22.1,15.1 21.9,15.3L20.9,16.3L18.8,14.2L19.8,13.2C19.9,13.1 20,13 20.2,13M20.2,16.9L14.1,23H12V20.9L18.1,14.8L20.2,16.9Z"}></ha-svg-icon>
                        ${this._is_yaml?"Visual Editor":"Yaml Editor"}
                      </div>
                      </switch-manager-menu>
                    </div>
                    <div class="sequence-options">
                      <ha-selector-select
                        id="mode-selector"
                        .hass=${this.hass}
                        .value=${this.config?.buttons[this.button_index]?.actions[this.action_index]?.mode}
                        label="Mode"
                        .selector=${{select:{mode:"dropdown",options:wt.map(t=>({label:t.charAt(0).toUpperCase()+t.slice(1),value:t}))}}}
                        @value-changed=${this._modeValueChanged}
                      ></ha-selector-select>
                      ${this._canLoop()?j`
                            <span id="loop-options">
                              <ha-formfield
                                label="Repeat until ${this._releaseTitle()}"
                                title="Run the sequence again and again until the release event of this button arrives"
                              >
                                <ha-switch
                                  .checked=${!!this._currentAction()?.loop}
                                  @change=${this._loopChanged}
                                ></ha-switch>
                              </ha-formfield>
                              ${this._currentAction()?.loop?j`<label id="loop-interval">
                                    <span>Interval (ms)</span>
                                    <input
                                      type="number"
                                      min="50"
                                      max="5000"
                                      step="50"
                                      .value=${String(this._currentAction()?.loop_interval??250)}
                                      @change=${this._loopIntervalChanged}
                                    />
                                  </label>`:Z}
                            </span>
                          `:Z}
                    </div>
                    ${this._is_yaml?j`<ha-yaml-editor
                          .hass=${this.hass}
                          .value=${this.sequence}
                          @value-changed=${this._configSequenceChanged}
                        ></ha-yaml-editor>`:j`<ha-automation-action
                          .hass=${this.hass}
                          role="region"
                          aria-labelledby="sequence-heading"
                          .actions=${this.sequence}
                          @value-changed=${this._configSequenceChanged}
                          .narrow=${this.narrow}
                          .disabled=${this.disabled}
                        ></ha-automation-action>`}
                  </div>
                </ha-card>
              `}
        </main>
        ${t?Z:j`
              <div class="fab-container">
                <switch-manager-fab
                  label="Save"
                  .path=${"M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z"}
                  collapse
                  @click=${this._save}
                  class=${Je({dirty:this._dirty,blocked:this._block_save})}
                ></switch-manager-fab>
              </div>
            `}
      </div>
    `}_renderButtonHead(){const t=this.config?.buttons[this.button_index];if(!this.blueprint||!t)return Z;const e=qe(this.blueprint,this.button_index);return j`
      <div class="button-head">
        <span class="button-name">${e}</span>
        <button
          class="icon-toggle"
          aria-expanded=${this._iconOpen?"true":"false"}
          @click=${()=>this._iconOpen=!this._iconOpen}
        >
          ${t.icon?j`<ha-icon .icon=${t.icon}></ha-icon> Change icon`:"+ Add icon"}
        </button>
      </div>
      ${this._iconOpen?j`<div class="icon-choice">
            <ha-selector
              .hass=${this.hass}
              .selector=${{icon:{}}}
              .required=${!1}
              .label=${`${e} icon`}
              .value=${t.icon||""}
              @value-changed=${this._iconChanged}
            ></ha-selector>
            ${t.icon?j`<button
                  class="icon-toggle"
                  @click=${()=>this._iconChanged(new CustomEvent("value-changed",{detail:{value:""}}))}
                >
                  Remove icon
                </button>`:Z}
          </div>`:Z}
    `}_renderViews(t){const e=ge(this._savedFlash,this._flashState).any;return j`<div class="views" role="tablist">
      ${["actions","lights"].map(i=>j`<button
          role="tab"
          aria-selected=${i===t?"true":"false"}
          @click=${()=>this._view=i}
        >
          ${"actions"===i?"Actions":"Lights"}
          ${"lights"===i&&e?j`<span class="waiting" title="Waiting for the remote">waiting</span>`:Z}
        </button>`)}
    </div>`}_renderBackButton(){return j`<ha-icon-button
      .path=${"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"}
      label="Back"
      @click=${this._backTapped}
    ></ha-icon-button>`}connectedCallback(){super.connectedCallback(),this.params&&!this._dirty?this._loadConfig():this.config&&!this.config._error&&(this._monitor(),this._watchLights()),this._startListeners()}disconnectedCallback(){this._killListener("_reloadListener"),this._killListener("_updateListener"),this._killListener("_subscribedMonitor"),this._unwatchLights(),super.disconnectedCallback()}get _paramsKey(){return"id"in this.params?`edit:${this.params.id}`:`new:${this.params.blueprint}`}willUpdate(t){t.has("params")&&this._paramsKey!==this._loadedKey&&(this._killListener("_subscribedMonitor"),this._unwatchLights(),this.config=void 0,this.blueprint=void 0,this.button_index=0,this.action_index=0,this._view="actions",this._iconOpen=!1,this._errors=void 0,this._block_save=!1,this._is_yaml=!1,this._dirty=!1,this._loadConfig())}_killListener(t){return!!this[t]&&(this[t](),this[t]=void 0,!0)}async _startListeners(){const t=await this.hass.connection.subscribeEvents(t=>{"switch_manager"===t.data.domain&&"reload"===t.data.service&&this._loadConfig()},"call_service");if(!this.isConnected)return void t();this._killListener("_reloadListener"),this._reloadListener=t;const e=await this.hass.connection.subscribeEvents(t=>{String(this.config?.id)===t.data.config_id&&(this._dirty?zt(this,"This switch was changed elsewhere, open it again"):this._loadConfig())},"switch_manager_config_updated");this.isConnected?(this._killListener("_updateListener"),this._updateListener=e):e()}async _loadConfig(){const t=this._paramsKey;this._loadedKey=t,this._loadError=void 0;try{if("id"in this.params){this.is_new=!1;const e=await this.hass.callWS({type:kt("configs"),config_id:this.params.id});if(t!==this._loadedKey)return;if(!e.config)throw new Error("Switch not found");this._setConfig(e.config)}else if(this.is_new=!0,this._dirty=!0,"blueprint"in this.params){const e=await this._loadBlueprint(this.params.blueprint);if(t!==this._loadedKey)return;this._setConfig(function(t){const e={id:null,name:"New Switch",enabled:!0,identifier:"",extra_identifiers:[],blueprint:t,valid_blueprint:!0,buttons:[],is_mismatch:!1,rotate:0};return t.buttons.forEach((t,i)=>{e.buttons[i]={actions:[]},t.actions.forEach((t,s)=>{e.buttons[i].actions[s]={mode:wt[0],sequence:[]}})}),e}(e.blueprint)),this._showRenameDialog(!0)}}catch(e){t===this._loadedKey&&(this._loadError=e?.message||"Could not load this switch")}}_loadBlueprint(t){return this.hass.callWS({type:kt("blueprints"),blueprint_id:t})}_setConfig(t){if(this.config=t,t._error)return this._errors=t._error,void(this._block_save=!0);this._savedFlash=structuredClone(t.lights?.flash),this._setBlueprint(t.blueprint),this._updateSequence(),this._monitor(),this._watchLights()}_unwatchLights(){this._lightsRequest++,this._lightsUnsubscribe?.(),this._lightsUnsubscribe=void 0,this._lightStates=[],this._flashState=void 0,this._blink=void 0,window.clearTimeout(this._blinkTimer)}_blinkButton(t,e){const i=e||this._flashState?.colors[String(t)],s=this._flashState?.brightness??100;this.blueprint?.lights?.flash&&i&&s&&(this._blink={color:_e[i],brightness:s,count:++this._blinks},window.clearTimeout(this._blinkTimer),this._blinkTimer=window.setTimeout(()=>this._blink=void 0,1300))}async _watchLights(){if(this._unwatchLights(),this.is_new||!this.blueprint?.lights||!this.config?.id)return;const t=this._lightsRequest;try{const e=await me(this.hass,e=>{t===this._lightsRequest&&(this._lightStates=e.available?e.leds:[],this._flashState=e.available?e.flash:void 0)},this.config.id);t===this._lightsRequest&&this.isConnected?this._lightsUnsubscribe=e:e()}catch{}}_drawLights(){const t=this.shadowRoot?.querySelector("#switch-svg");if(!t||!this.blueprint)return;let e=t.querySelector("g.lights");e||(e=document.createElementNS("http://www.w3.org/2000/svg","g"),e.setAttribute("class","lights"),t.insertBefore(e,t.querySelector(".button"))),lt(W`${ye(this.blueprint,this._lightStates)}`,e);const i=this.blueprint.lights?.flash;if(i){let e=t.querySelector("g.press-light");e||(e=document.createElementNS("http://www.w3.org/2000/svg","g"),e.setAttribute("class","press-light"),t.append(e)),lt(W`${function(t,e){return W`
    <circle class="led-spot" cx=${t.x} cy=${t.y} r=${t.r}></circle>
    ${e?Kt(e.count,W`<circle class="led-blink" cx=${t.x} cy=${t.y} r=${1.5*t.r}
              style=${Ft({fill:e.color,"--glow":e.color,"--peak":String(ve(e.brightness))})}></circle>`):Z}`}(i,this._blink)}`,e)}const s=new Set(this._lightStates.filter(t=>t.lit).map(t=>this.blueprint.lights?.leds?.[t.led]?.button));t.querySelectorAll(".button").forEach(t=>{t.toggleAttribute("lit",s.has(Number(t.getAttribute("index"))))})}updated(){this._drawLights(),this._drawSelection()}_drawSelection(){const t=this.shadowRoot?.querySelector("#switch-svg");if(!t)return;t.querySelector("g.selection")?.remove();const e=t.querySelector(".button[selected]");if(!e)return;const i=document.createElementNS("http://www.w3.org/2000/svg","g");i.setAttribute("class","selection");for(const t of["ring-dark","ring-light"]){const s=e.cloneNode(!1);for(const t of["index","selected","empty","lit","pressed"])s.removeAttribute(t);s.setAttribute("class",t),i.append(s)}t.append(i)}_lightsChanged(t){this.config.lights=t.detail.lights,this.requestUpdate("config"),this._dirty=!0}async _monitor(){if(this.is_new)return;this._killListener("_subscribedMonitor");const t=this.config.id,e=await this.hass.connection.subscribeMessage(t=>{if("action_triggered"===t.event){if(!this.config?.identifier)return;if(t.button===this.button_index&&(this.blueprint?.buttons[this.button_index]?.actions.length??0)>1&&this.button_actions.flash(t.action),this._blinkButton(t.button),1===this.blueprint?.buttons?.length)return void zt(this,"Button Pressed");const e=this.svg?.querySelector(`[index="${t.button}"]`);e&&(e.removeAttribute("pressed"),e.setAttribute("pressed",""),setTimeout(()=>e.removeAttribute("pressed"),1e3))}"incoming"!==t.event&&"action_triggered"!==t.event||!this._debug||console.log(t)},{type:kt("config/monitor"),config_id:t});this.isConnected&&this.config?.id===t?(this._killListener("_subscribedMonitor"),this._subscribedMonitor=e):e()}_setBlueprint(t){this.blueprint=t,this.requestUpdate(),this._drawSVG()}async _drawSVG(){if(!this.blueprint?.has_image)return;await this.updateComplete;const t=this.svg;if(t){const e=t.cloneNode(!1);t.parentNode.replaceChild(e,t)}const e=new Image;e.src=$t(`${this.blueprint.id}.png`),e.onload=()=>{const t=this.svg;if(!t)return;t.setAttributeNS(null,"viewBox",`0 0 ${e.width} ${e.height}`);const i=document.createElementNS("http://www.w3.org/2000/svg","image");i.setAttributeNS(null,"x","0"),i.setAttributeNS(null,"y","0"),i.setAttributeNS(null,"width",e.width.toString()),i.setAttributeNS(null,"height",e.height.toString()),i.setAttributeNS("http://www.w3.org/1999/xlink","href",e.src),i.setAttributeNS(null,"visibility","visible"),t.prepend(i),this._drawLights()},this.blueprint.buttons.length>1&&this.blueprint.buttons.forEach((t,e)=>{let i;if(t.x>-1&&t.y>-1&&t.width>0&&t.height>0)i=document.createElementNS("http://www.w3.org/2000/svg","rect"),i.setAttributeNS(null,"x",t.x.toString()),i.setAttributeNS(null,"y",t.y.toString()),i.setAttributeNS(null,"width",t.width.toString()),i.setAttributeNS(null,"height",t.height.toString());else if(t.x>-1&&t.y>-1&&t.width>0)i=document.createElementNS("http://www.w3.org/2000/svg","circle"),i.setAttributeNS(null,"cx",t.x.toString()),i.setAttributeNS(null,"cy",t.y.toString()),i.setAttributeNS(null,"r",t.width.toString());else{if(!t.d)return;i=document.createElementNS("http://www.w3.org/2000/svg","path"),i.setAttributeNS(null,"d",t.d.toString())}i.setAttribute("class","button"),i.setAttribute("index",e.toString()),this.button_index===e&&i.setAttribute("selected",""),this._buttonTotalSequence(this.config.buttons[e])||i.setAttribute("empty",""),i.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),this._setButtonIndex(parseInt(t.target.getAttribute("index")))}),this.svg?.append(i)}),this._drawLights(),this._drawSelection()}_buttonTotalSequence(t){let e=0;return t.actions.forEach(t=>e+=t.sequence.length),e}_updateSequence(t){t&&(this.config.buttons[this.button_index].actions[this.action_index].sequence=t),this.sequence=[...this.config?.buttons[this.button_index]?.actions[this.action_index]?.sequence||[]]}_validate(){return this._errors=void 0,!!this.config?.identifier||(this._showIdentifierAutoDiscoveryDialog({continueSave:!0}),!1)}_save(){!this._block_save&&this._validate()&&this.config&&!this.config._error&&(this._block_save=!0,this._dirty=!1,this.hass.callWS({type:kt("config/save"),config:{...this.config,...this.config.lights?{lights:be(this.config.lights)}:{},blueprint:this.config.blueprint.id}}).then(t=>{this.is_new&&(this.is_new=!1,this.config.id=t.config_id,this._loadedKey=`edit:${t.config_id}`,St(yt(`edit/${t.config_id}`),!0),this._monitor()),this._savedFlash=structuredClone(this.config?.lights?.flash),this._watchLights(),zt(this,"Switch Saved")}).catch(t=>{zt(this,t.message),this._errors=t.message,this._dirty=!0}).finally(()=>this._block_save=!1))}_backTapped(){Mt()}_actionChanged(t){this._setActionIndex(t.detail.index)}_setButtonIndex(t){t!==this.button_index&&(this.button_index=t,this._iconOpen=!1,this.svg?.querySelector("[selected]")?.removeAttribute("selected"),this.svg?.querySelector(`[index="${t}"]`)?.setAttribute("selected",""),this._setActionIndex(0))}_setActionIndex(t){this.action_index=t,this._updateSequence(),this._is_yaml&&this._yamlEditor?.setValue(this.sequence)}_configSequenceChanged(t){let e=t.detail.value;!this._is_yaml||e&&Array.isArray(e)||(e=[]),this.requestUpdate("config"),this._updateSequence(e),this._errors=void 0,this._dirty=!0}_iconChanged(t){t.stopPropagation();const e=this.config?.buttons[this.button_index],i=t.detail.value||null;e&&(e.icon||null)!==i&&(e.icon=i,this._iconOpen=!1,this.requestUpdate("config"),this._dirty=!0)}_rotate(){this.config.rotate=this.config.rotate>=3?0:this.config.rotate+1,this.requestUpdate("config"),this._dirty=!0}_toggleDebug(){this._debug=!this._debug,zt(this,"Debug "+(this._debug?"Enabled. View dev console":"Disabled"))}_toggleYaml(){this._is_yaml=!this._is_yaml,this.updateComplete.then(()=>{this._is_yaml&&this._yamlEditor?.setValue(this.sequence)})}_currentAction(){return this.config?.buttons[this.button_index]?.actions[this.action_index]}_currentBlueprintAction(){return this.blueprint?.buttons[this.button_index]?.actions[this.action_index]}_canLoop(){const t=this._currentBlueprintAction()?.release_index;return null!=t}_releaseTitle(){const t=this._currentBlueprintAction()?.release_index;return null==t?"release":this.blueprint?.buttons[this.button_index]?.actions[t]?.title??"release"}_loopChanged(t){const e=this._currentAction();if(!e)return;const i=t.target.checked;!!e.loop!==i&&(e.loop=i,i&&!e.loop_interval&&(e.loop_interval=250),this.requestUpdate("config"),this._dirty=!0)}_loopIntervalChanged(t){const e=this._currentAction();if(!e)return;let i=parseInt(t.target.value,10);isNaN(i)&&(i=250),i=Math.min(5e3,Math.max(50,i)),e.loop_interval!==i&&(e.loop_interval=i,this.requestUpdate("config"),this._dirty=!0)}_modeValueChanged(t){const e=this.config?.buttons[this.button_index]?.actions[this.action_index]?.mode;e!==t.detail.value&&(this.config.buttons[this.button_index].actions[this.action_index].mode=t.detail.value,this.requestUpdate("config"),this._dirty=!0)}_toggleEnabled(){this.config&&!this.is_new&&(this.config.enabled=!this.config.enabled,this.hass.callWS({type:kt("config/enabled"),enabled:this.config.enabled,config_id:this.config.id}),this.requestUpdate("config"))}_fixMismatch(){this.config&&this.hass.callWS({type:kt("config/save"),config:{...this.config,blueprint:this.config.blueprint.id},fix_mismatch:!0}).then(t=>{this._errors=void 0,this._block_save=!1,this.button_index=0,this.action_index=0,this._setConfig(t.config),zt(this,"Mismatch Fixed")}).catch(t=>{this._errors=t.message,zt(this,t.message)})}_deleteConfirm(){this.is_new||Tt(this,"switch-manager-dialog-confirm",()=>Promise.resolve().then(function(){return hi}),{title:"Delete switch?",text:`${this.config?.name} will be permanently deleted.`,confirmText:"Delete",dismissText:"Cancel",confirm:()=>{this.hass.callWS({type:kt("config/delete"),config_id:this.config.id.toString()}).then(()=>Mt())},confirmation:!0,destructive:!0})}_showIdentifierAutoDiscoveryDialog({continueSave:t=!1,creating:e=!1}={}){Tt(this,"switch-manager-dialog-identifier-auto-discovery",()=>Promise.resolve().then(function(){return gi}),{switch_id:this.config?.id,identifier:this.config?.identifier,extra_identifiers:this.config?.extra_identifiers,blueprint:this.blueprint,required:t,update:e=>{this.config.identifier=e.identifier,this.config.extra_identifiers=e.extra_identifiers,this._dirty=!0,this.requestUpdate(),t&&e.identifier&&this._save()},onClose:t=>{!e||t||this.config?.identifier||Mt()}})}_showRenameDialog(t=!1){Tt(this,"switch-manager-dialog-rename-switch",()=>Promise.resolve().then(function(){return mi}),{config:this.config,update:t=>{this.config.name=t.name,this.config.description=t.description,this._dirty=!0,this.requestUpdate()},onClose:e=>{t&&(e?this._showIdentifierAutoDiscoveryDialog({creating:!0}):Mt())}})}_changeDevice(){if(this._dirty)return void zt(this,"Save your changes before changing the device");const t=this.config.id;Tt(this,"switch-manager-dialog-blueprint-selector",()=>Promise.resolve().then(function(){return Ae}),{onSelect:e=>St(yt(`change/${t}/${e.id}`))})}_showCopyFromDialog(){Tt(this,"switch-manager-dialog-copy-from",()=>Promise.resolve().then(function(){return fi}),{blueprint_id:this.config?.blueprint?.id,current_switch_id:this.config?.id,update:t=>{this.config.buttons=t.buttons,!1!==t.variables&&(this.config.variables=t.variables),t.lights&&(this.config.lights=t.lights),this._dirty=!0,this._updateSequence(),this._drawSVG()},onClose:()=>{}})}_showVariablesEditorDialog(){Tt(this,"switch-manager-dialog-variables-editor",()=>Promise.resolve().then(function(){return wi}),{config:this.config,update:t=>{this.config.variables=t.variables,this._dirty=!0,this.requestUpdate()},onClose:()=>{}})}static{this.styles=[ke,xe,n`
      /* Black and white only: any color here could be read as a light. */
      @keyframes pressed {
        to {
          stroke: #000;
          stroke-width: 9;
          filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff);
        }
      }
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 5;
      }
      main {
        max-width: 1040px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      ha-card {
        display: block;
        --mdc-select-fill-color: transparent;
      }
      ha-alert {
        display: block;
      }
      .alert-action {
        background: none;
        border: none;
        cursor: pointer;
        font: inherit;
        font-weight: 500;
        color: var(--primary-color);
        min-height: 40px;
        padding: 8px 12px;
      }
      .state-message {
        padding: 24px;
        text-align: center;
        color: var(--secondary-text-color);
      }
      .device-title {
        padding: 16px 16px 12px;
        overflow-wrap: anywhere;
      }
      .device-name {
        font-size: 18px;
        font-weight: 500;
      }
      .device-service {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      /* The picture sits on its own neutral stage, apart from the tabs. */
      [hidden] {
        display: none !important;
      }
      .button-head {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 16px 8px;
      }
      .button-name {
        flex: 1;
        min-width: 0;
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .icon-toggle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 40px;
        padding: 6px 12px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: none;
        color: var(--primary-color);
        font: inherit;
        cursor: pointer;
        white-space: nowrap;
      }
      .views {
        display: flex;
        margin: 0 12px 12px;
        padding: 3px;
        gap: 3px;
        border-radius: 12px;
        background: rgba(127, 127, 127, 0.14);
      }
      .views button {
        flex: 1;
        min-height: 40px;
        border: none;
        border-radius: 9px;
        background: none;
        color: var(--secondary-text-color);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      .views button[aria-selected="true"] {
        background: var(--card-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
      .views .waiting {
        margin-left: 6px;
        font-size: 12px;
        color: var(--warning-color, #ffa600);
      }
      .icon-choice {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        margin: 0 12px 12px;
      }
      .icon-choice ha-selector {
        align-self: stretch;
        display: block;
      }
      #switch-image {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 0 12px 12px;
        padding: 20px;
        border-radius: 12px;
        background: rgba(127, 127, 127, 0.12);
      }
      #switch-image > svg {
        display: block;
        overflow: visible;
        width: 100%;
        max-width: 640px;
        height: 340px;
      }
      /* Sideways: a square box, so the turned picture stays on the stage. */
      #switch-image[rotate="1"] > svg,
      #switch-image[rotate="3"] > svg {
        width: min(340px, 100%);
        height: auto;
        aspect-ratio: 1;
      }
      #switch-image[rotate="1"] > svg {
        rotate: 90deg;
      }
      #switch-image[rotate="2"] > svg {
        rotate: 180deg;
      }
      #switch-image[rotate="3"] > svg {
        rotate: 270deg;
      }
      #switch-image ha-svg-icon {
        color: var(--primary-color);
        --mdc-icon-size: 200px;
        width: 200px;
        height: 200px;
      }
      #switch-image svg image {
        filter: drop-shadow(0px 0px 8px #00000055);
      }
      #switch-image svg .button {
        fill: #00000000;
        stroke: #80808066;
        stroke-width: 2;
        vector-effect: non-scaling-stroke;
        cursor: pointer;
      }
      #switch-image svg .button[empty] {
        fill: #cfcfcf66;
      }
      /* A lit button shows the light's own color and nothing on top of it. */
      #switch-image svg .button[lit],
      #switch-image svg .button[selected] {
        fill: #00000000;
      }
      @media (hover: hover) {
        #switch-image svg .button:not([selected]):hover {
          stroke: #000;
          stroke-dasharray: 3 3;
          filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff);
        }
      }
      #switch-image svg .button[pressed] {
        animation: 0.4s pressed;
        animation-iteration-count: 2;
        animation-direction: alternate;
      }
      /* Selection: black and white dashes, seen on any device and any light. */
      #switch-image svg .selection * {
        fill: none;
        vector-effect: non-scaling-stroke;
        pointer-events: none;
      }
      #switch-image svg .selection .ring-dark {
        stroke: #000;
        stroke-width: 6;
      }
      #switch-image svg .selection .ring-light {
        stroke: #fff;
        stroke-width: 3;
        stroke-dasharray: 7 5;
      }
      #sequence-container {
        padding: 8px 16px 16px;
      }
      .header {
        display: flex;
        align-items: center;
      }
      .header .name {
        flex: 1;
        margin: 0;
        font-size: 18px;
        font-weight: 500;
      }
      .sequence-options {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px 20px;
        margin: 4px 0 16px;
      }
      #loop-options {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        font-size: 14px;
      }
      #loop-interval {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      #loop-interval input {
        width: 88px;
        min-height: 40px;
        box-sizing: border-box;
        padding: 6px 10px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
        border-radius: 8px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
      }
      #loop-interval input:focus {
        outline: none;
        border-color: var(--primary-color);
      }
      .fab-container {
        position: fixed;
        right: 0;
        bottom: 0;
        overflow: hidden;
        padding: 16px;
        padding-bottom: calc(16px + env(safe-area-inset-bottom));
        z-index: 1;
        /* The hidden Save button must not leave a dead area over the editor. */
        pointer-events: none;
      }
      switch-manager-fab {
        pointer-events: auto;
        position: relative;
      }
      switch-manager-fab[collapse] {
        bottom: calc(-80px - env(safe-area-inset-bottom));
        transition: bottom 0.3s;
      }
      switch-manager-fab.dirty {
        bottom: 0;
      }
      switch-manager-fab.blocked {
        bottom: calc(-80px - env(safe-area-inset-bottom));
      }
      @media (max-width: 700px) {
        #switch-image {
          padding: 16px;
        }
        #switch-image > svg {
          height: 300px;
        }
      }
    `]}};t([_t({attribute:!1})],Qe.prototype,"hass",void 0),t([_t({type:Boolean})],Qe.prototype,"narrow",void 0),t([_t({attribute:!1})],Qe.prototype,"panel",void 0),t([_t({attribute:!1})],Qe.prototype,"route",void 0),t([_t({attribute:!1})],Qe.prototype,"params",void 0),t([_t({attribute:!1})],Qe.prototype,"blueprint",void 0),t([_t({attribute:!1})],Qe.prototype,"config",void 0),t([_t({type:Boolean})],Qe.prototype,"disabled",void 0),t([mt()],Qe.prototype,"_subscribedMonitor",void 0),t([mt()],Qe.prototype,"_reloadListener",void 0),t([mt()],Qe.prototype,"_updateListener",void 0),t([mt()],Qe.prototype,"sequence",void 0),t([mt()],Qe.prototype,"button_index",void 0),t([mt()],Qe.prototype,"action_index",void 0),t([mt()],Qe.prototype,"is_new",void 0),t([mt()],Qe.prototype,"_is_yaml",void 0),t([mt()],Qe.prototype,"_dirty",void 0),t([mt()],Qe.prototype,"_debug",void 0),t([mt()],Qe.prototype,"_block_save",void 0),t([mt()],Qe.prototype,"_errors",void 0),t([mt()],Qe.prototype,"_loadError",void 0),t([mt()],Qe.prototype,"_lightStates",void 0),t([mt()],Qe.prototype,"_flashState",void 0),t([mt()],Qe.prototype,"_blink",void 0),t([mt()],Qe.prototype,"_savedFlash",void 0),t([mt()],Qe.prototype,"_view",void 0),t([mt()],Qe.prototype,"_iconOpen",void 0),t([bt("#switch-svg")],Qe.prototype,"svg",void 0),t([bt("switch-manager-button-actions")],Qe.prototype,"button_actions",void 0),t([bt("ha-yaml-editor")],Qe.prototype,"_yamlEditor",void 0),Qe=t([pt("switch-manager-switch-editor")],Qe);let Ye=class extends ht{constructor(){super(...arguments),this.icons=[],this._loaded=""}updated(){const t=this.blueprint?.id;if(!this.blueprint?.has_image||t===this._loaded)return;this._loaded=t,this._size=void 0;const e=new Image;e.onload=()=>{t===this._loaded&&(this._size=[e.width,e.height])},e.src=$t(`${t}.png`)}render(){if(!this._size)return j``;const[t,e]=this._size,i=.065*Math.max(t,e),s=this.blueprint.buttons.length>1,o=Ve(this.blueprint.buttons.map(t=>{const e=He(t);return e&&[e.x+e.width/2,e.y+e.height/2]}),2*i);return j`<svg viewBox="0 0 ${t} ${e}">
        <image href=${$t(`${this.blueprint.id}.png`)} width=${t} height=${e}></image>
        ${s?o.map((t,e)=>{if(!t)return"";const s=this.icons[e]?1.5*i:0,[o,r]=[t[0]-s,t[1]-s];return W`<circle cx=${o} cy=${r} r=${i}></circle>
                <text x=${o} y=${r} font-size=${1.3*i}>${e+1}</text>`}):""}
      </svg>
      <switch-manager-button-icons
        .blueprint=${this.blueprint}
        .icons=${this.icons}
      ></switch-manager-button-icons>`}static{this.styles=n`
    :host {
      display: block;
      position: relative;
      height: 150px;
    }
    svg {
      overflow: visible;
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.3));
    }
    circle {
      fill: var(--primary-color);
    }
    text {
      fill: var(--text-primary-color, #fff);
      text-anchor: middle;
      dominant-baseline: central;
      font-weight: 700;
    }
  `}};t([_t({attribute:!1})],Ye.prototype,"blueprint",void 0),t([_t({attribute:!1})],Ye.prototype,"icons",void 0),t([mt()],Ye.prototype,"_size",void 0),Ye=t([pt("switch-manager-button-map")],Ye);let Xe=class extends ht{constructor(){super(...arguments),this.narrow=!1,this._sources=[],this._choices={},this._identifiers=[""],this._others=[],this._error="",this._saving=!1,this._proposal={},this._loadedKey=""}get isDirty(){return this._identifiers.some(Boolean)||!!this._config&&this._identifiers.length!==Rt(this._config).length||this._sources.some(t=>this._choices[t.key]!==this._proposal[t.key])}willUpdate(t){const e=`${this.params.id}/${this.params.blueprint}`;t.has("params")&&e!==this._loadedKey&&this._load(e)}async _load(t){this._loadedKey=t,this._config=this._target=void 0,this._identifiers=[""],this._error="",this._sources=[];try{const[e,i]=await Promise.all([this.hass.callWS({type:kt("configs"),config_id:this.params.id}),this.hass.callWS({type:kt("blueprints"),blueprint_id:this.params.blueprint})]);if(t!==this._loadedKey)return;const s=e.config,o=i.blueprint;if(!s)throw new Error("Switch not found");if(!s.valid_blueprint||"object"!=typeof o)throw new Error("Blueprint is not loaded, check the logs");this._sources=function(t,e){const i=[];return t.buttons.forEach((t,s)=>{t.actions.forEach((t,o)=>{t.sequence?.length&&i.push({key:Ne(s,o),button:s,action:o,title:e.buttons[s]?.actions[o]?.title||`action ${o+1}`,data:t})})}),i}(s,s.blueprint),this._proposal=Ie(s.blueprint,o,this._sources),this._choices={...this._proposal},this._identifiers=Rt(s).map(()=>""),this._config=s,this._target=o,this._loadOthers()}catch(e){t===this._loadedKey&&(this._error=e?.message||"Could not load this switch")}}async _loadOthers(){try{const t=await this.hass.callWS({type:kt("configs")});this._others=Object.values(t.configs)}catch{}}render(){const t=this._config,e=this._target;return j`
      <div class="toolbar">
        <ha-icon-button
          .path=${"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"}
          label="Back"
          @click=${this._back}
        ></ha-icon-button>
        <div class="main-title">
          Change device${t?` - ${t.name}`:""}
        </div>
      </div>
      <div class="view">
        <main>
          ${t&&e?this._renderForm(t,e):j`<div class="state-message">
                ${this._error?j`<ha-alert alert-type="error">${this._error}</ha-alert>`:"Loading…"}
              </div>`}
        </main>
      </div>
    `}_renderForm(t,e){const i=this._sources.filter(t=>!this._choices[t.key]).length,s=this._sources.filter(t=>this._choices[t.key]===Oe).length,o=this._sources.length-i-s,r=i?`Choose what happens to ${i} more action${i>1?"s":""}.`:this._identifiers.some(t=>!t.trim())?this._identifiers.length>1?"Enter or remove every new identifier.":"Enter the new device's identifier.":new Set(this._identifiers.map(t=>t.trim())).size!==this._identifiers.length?"The same identifier is listed twice.":"",n=je(t,e,this._sources,this._choices),a=t.buttons.filter(t=>t.icon).length-n.filter(Boolean).length;return j`
      <ha-card outlined>
        <div class="devices">
          ${this._renderDevice("Now",t.blueprint,t.buttons.map(t=>t.icon))}
          <ha-svg-icon .path=${"M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z"}></ha-svg-icon>
          ${this._renderDevice("New",e,n)}
        </div>
        <div class="pick">
          <button @click=${this._pickBlueprint}>Pick a different device</button>
        </div>
      </ha-card>

      <ha-card outlined>
        <div class="section">
          <h2>Actions</h2>
          ${t.is_mismatch?j`<p class="warn">
                This switch did not match its blueprint any more, so check each
                destination carefully.
              </p>`:Z}
          ${this._sources.length?this._sources.map(i=>this._renderSource(t,e,i)):j`<p class="hint">No actions are configured on this switch.</p>`}
        </div>
      </ha-card>

      <ha-card outlined>
        <div class="section">
          <h2>
            New device identifier${this._identifiers.length>1?"s":""}
          </h2>
          ${this._identifiers.map((i,s)=>this._renderIdentifier(t,e,i,s))}
          <button
            class="add"
            @click=${()=>this._identifiers=[...this._identifiers,""]}
          >
            Add identifier
          </button>
          <p class="hint">
            ${e.service} identifiers. The old
            ${Rt(t).length>1?"ones were":"one was"}
            <code>${Rt(t).join(", ")||"empty"}</code>
            (${t.blueprint.service}) and will stop working for this switch.
          </p>
        </div>
      </ha-card>

      <p class="hint summary">
        Name, room, description, variables and enabled state are kept; rotation
        is reset. ${o} action${1===o?"":"s"} will move${s?`, ${s} will be removed`:""}.
      </p>
      ${a?j`<p class="warn summary">
            ${a} button icon${a>1?"s have":" has"} no place on the
            new device yet and will not be carried over.
          </p>`:Z}
      ${e.id!==t.blueprint.id&&Object.keys(t.lights?.leds??t.lights?.flash??{}).length?j`<p class="warn summary">
            Light settings are not carried over to a different kind of device.
          </p>`:Z}
      ${r?j`<p class="warn summary">${r}</p>`:Z}
      <div class="buttons">
        <button class="outlined" @click=${this._back}>Cancel</button>
        <button
          class="primary"
          ?disabled=${!!r||this._saving}
          @click=${this._save}
        >
          Save
        </button>
      </div>
    `}_renderIdentifier(t,e,i,s){const o=qt(this._others,e.id,t.id,i);return j`
      <div class="identifier">
        <input
          type="text"
          aria-label=${s?`Identifier ${s+1}`:"Identifier"}
          placeholder=${e.mqtt_topic_format||"Identifier"}
          .value=${i}
          @input=${t=>this._setIdentifier(s,t.target.value)}
        />
        <button class="outlined" @click=${()=>this._detect(s)}>Detect</button>
        ${this._identifiers.length>1?j`<button
              class="outlined remove"
              aria-label="Remove identifier ${s+1}"
              @click=${()=>this._identifiers=this._identifiers.filter((t,e)=>e!==s)}
            >
              ✕
            </button>`:Z}
      </div>
      ${o.length?j`<div class="warn">
            Also used by ${o.join(", ")}: both will run.
          </div>`:Z}
    `}_setIdentifier(t,e){this._identifiers=this._identifiers.map((i,s)=>s===t?e:i)}_renderDevice(t,e,i){return j`<div class="device">
      <div class="caption">${t}</div>
      <switch-manager-button-map
        .blueprint=${e}
        .icons=${i}
      ></switch-manager-button-map>
      <div class="device-name">${e.name}</div>
      <div class="caption">${e.service}</div>
    </div>`}_renderSource(t,e,i){const s=this._choices[i.key],o=i.data.sequence.length,r=!!i.data.loop&&Ue(t.blueprint,i.key),n=r&&!!s&&s!==Oe&&!Ue(e,s),a=t=>this._sources.find(e=>e!==i&&this._choices[e.key]===t);return j`
      <div class="row ${s?"":"open"}">
        <div class="from">
          <span class="what">
            ${t.buttons[i.button].icon?j`<ha-icon
                  .icon=${t.buttons[i.button].icon}
                ></ha-icon>`:Z}
            ${qe(t.blueprint,i.button)} · ${i.title}
          </span>
          <span class="hint">
            ${o} step${o>1?"s":""} · ${i.data.mode}${r?" · repeats until release":""}
          </span>
        </div>
        <select
          aria-label="Destination for ${qe(t.blueprint,i.button)} ${i.title}"
          @change=${t=>this._choose(i.key,t.target.value)}
        >
          <option value="" disabled ?selected=${!s}>Choose…</option>
          <option value=${Oe} ?selected=${s===Oe}>Don't transfer</option>
          ${e.buttons.map((t,i)=>j`<optgroup label=${qe(e,i)}>
              ${t.actions.map((t,o)=>{const r=Ne(i,o);return j`<option value=${r} ?selected=${s===r}>
                  ${qe(e,i)} · ${t.title}${a(r)?" (in use)":""}
                </option>`})}
            </optgroup>`)}
        </select>
        ${s?n?j`<span class="warn">
              Repeat until release is not available here and will be turned off.
            </span>`:Z:j`<span class="warn">No destination yet.</span>`}
      </div>
    `}_choose(t,e){const i={...this._choices};e!==Oe&&Object.keys(i).forEach(t=>{i[t]===e&&(i[t]="")}),i[t]=e,this._choices=i}_back(){!async function(t){if(!Lt){Lt=!0;try{await At(),Vt()?await Et():St(t,!0)}finally{Lt=!1}}}(yt(`edit/${this.params.id}`))}_pickBlueprint(){Tt(this,"switch-manager-dialog-blueprint-selector",()=>Promise.resolve().then(function(){return Ae}),{onSelect:t=>St(yt(`change/${this.params.id}/${t.id}`),!0)})}_detect(t){Tt(this,"switch-manager-dialog-identifier-auto-discovery",()=>Promise.resolve().then(function(){return gi}),{switch_id:this._config?.id,identifier:this._identifiers[t],single:!0,exclude:this._identifiers.filter((e,i)=>i!==t).map(t=>t.trim()).filter(Boolean),blueprint:this._target,update:e=>this._setIdentifier(t,e.identifier)})}async _save(){const t=this.params.id;this._saving=!0;try{await this.hass.callWS({type:kt("config/change_blueprint"),config_id:t,blueprint:this._target.id,identifier:this._identifiers[0].trim(),extra_identifiers:this._identifiers.slice(1).map(t=>t.trim()),icons:je(this._config,this._target,this._sources,this._choices),transfers:this._sources.map(t=>({from:[t.button,t.action],to:this._choices[t.key]===Oe?null:this._choices[t.key].split(":").map(Number)}))}),zt(this,"Device changed"),history.state?.from===`${Ct}/edit/${t}`?history.back():St(yt(`edit/${t}`),!0)}catch(t){zt(this,t.message)}this._saving=!1}static{this.styles=[ke,n`
      main {
        max-width: 720px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      ha-card {
        display: block;
      }
      ha-alert {
        display: block;
      }
      .state-message {
        padding: 24px;
        text-align: center;
        color: var(--secondary-text-color);
      }
      .devices {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px;
      }
      .devices > ha-svg-icon {
        flex-shrink: 0;
        color: var(--secondary-text-color);
      }
      .device {
        flex: 1;
        min-width: 0;
        text-align: center;
      }
      .device-name {
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .caption,
      .hint {
        font-size: 13px;
        color: var(--secondary-text-color);
        overflow-wrap: anywhere;
      }
      .pick {
        text-align: center;
        padding: 0 12px 8px;
      }
      .section {
        padding: 16px;
      }
      h2 {
        margin: 0 0 4px;
        font-size: 18px;
        font-weight: 500;
      }
      .row {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 12px 0;
        border-top: 1px solid var(--divider-color);
      }
      .row:first-of-type {
        border-top: 0;
      }
      .from {
        display: flex;
        flex-direction: column;
      }
      .what ha-icon {
        --mdc-icon-size: 18px;
        vertical-align: text-bottom;
      }
      .what {
        font-weight: 500;
      }
      .warn {
        font-size: 13px;
        color: var(--warning-color, #b26a00);
      }
      select,
      input {
        min-height: 44px;
        min-width: 0;
        box-sizing: border-box;
        padding: 8px 12px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
      }
      .row.open select {
        border-color: var(--warning-color, #b26a00);
      }
      .identifier {
        display: flex;
        gap: 8px;
        margin-top: 8px;
      }
      .add {
        padding: 0;
        margin-top: 4px;
      }
      button.remove {
        padding: 0 14px;
      }
      .identifier input {
        flex: 1;
      }
      button {
        min-height: 44px;
        padding: 0 20px;
        border: 1px solid transparent;
        border-radius: 22px;
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      button.outlined {
        border-color: var(--divider-color);
      }
      button.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      button:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .summary {
        margin: 0 4px;
      }
      .buttons {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      @media (max-width: 700px) {
        .buttons button {
          flex: 1;
        }
      }
    `]}};t([_t({attribute:!1})],Xe.prototype,"hass",void 0),t([_t({type:Boolean})],Xe.prototype,"narrow",void 0),t([_t({attribute:!1})],Xe.prototype,"params",void 0),t([mt()],Xe.prototype,"_config",void 0),t([mt()],Xe.prototype,"_target",void 0),t([mt()],Xe.prototype,"_sources",void 0),t([mt()],Xe.prototype,"_choices",void 0),t([mt()],Xe.prototype,"_identifiers",void 0),t([mt()],Xe.prototype,"_others",void 0),t([mt()],Xe.prototype,"_error",void 0),t([mt()],Xe.prototype,"_saving",void 0),Xe=t([pt("switch-manager-change-device")],Xe);const ti=["ha-automation-action","ha-service-control","ha-selector","ha-yaml-editor","ha-card","ha-alert","ha-svg-icon","ha-icon-button","ha-menu-button","ha-switch","ha-formfield"],ei="switch_manager:last-active",ii="switch_manager:last-view",si=["pointerdown","pointermove","keydown","wheel","touchmove","scroll"];function oi(t){try{return localStorage.getItem(t)||""}catch{return""}}function ri(t,e){try{localStorage.setItem(t,e)}catch{}}let ni=class extends ht{constructor(){super(...arguments),this.narrow=!1,this._params={},this._componentsLoaded=!1,this._storedView=oi(ii),this._lastActive=Number(oi(ei))||0,this._lastWrite=0,this._onVisibility=()=>{document.hidden||this._checkIdle()},this._onActivity=()=>{this._componentsLoaded&&(this._checkIdle(),this._touch())}}set route(t){this._route=t;const e=t.path.split("/");"new"===e[1]?this._params={action:"new",blueprint:e[2]}:"edit"===e[1]?this._params={action:"edit",id:e[2]}:"change"===e[1]?this._params={action:"change",id:e[2],blueprint:e[3]}:this._params={},this._componentsLoaded&&ri(ii,t.path)}get route(){return this._route}connectedCallback(){super.connectedCallback(),si.forEach(t=>window.addEventListener(t,this._onActivity,{capture:!0,passive:!0})),document.addEventListener("visibilitychange",this._onVisibility),this._idleTimer=window.setInterval(()=>this._checkIdle(),15e3),this._componentsLoaded&&this._checkIdle()}disconnectedCallback(){si.forEach(t=>window.removeEventListener(t,this._onActivity,{capture:!0})),document.removeEventListener("visibilitychange",this._onVisibility),window.clearInterval(this._idleTimer),super.disconnectedCallback()}_touch(){this._lastActive=Date.now(),this._lastActive-this._lastWrite>1e3&&(this._lastWrite=this._lastActive,ri(ei,String(this._lastActive)))}get _expired(){return this._lastActive>0&&Date.now()-this._lastActive>=3e5}_checkIdle(){this._expired&&(this._touch(),this._returnHome())}async _returnHome(){if(location.pathname!==Ct&&!location.pathname.startsWith(`${Ct}/`))return;const t=this.shadowRoot?.querySelector("switch-manager-switch-editor, switch-manager-change-device");if(!t?.isDirty&&![...Dt].some(t=>!!t.isDirty?.())){if(Dt.size>0)[...Dt].forEach(t=>t.closeDialog()),await At();else if(history.state?.dialog)return;await Mt()}}_restoreView(){const t=this._route?.path||"",e=this._lastActive>0&&!this._expired;location.pathname===Ct&&e&&this._storedView.startsWith("/edit/")?St(`${Ct}${this._storedView}`):(ri(ii,t),this._expired&&history.state?.from?.startsWith(Ct)&&this._returnHome())}render(){return this._componentsLoaded?"change"===this._params.action?j`
        <switch-manager-change-device
          .hass=${this.hass}
          .narrow=${this.narrow}
          .params=${this._params}
        ></switch-manager-change-device>
      `:"action"in this._params?j`
        <switch-manager-switch-editor
          .hass=${this.hass}
          .narrow=${this.narrow}
          .route=${this._route}
          .panel=${this.panel}
          .params=${this._params}
        ></switch-manager-switch-editor>
      `:j`
      <switch-manager-index
        .hass=${this.hass}
        .narrow=${this.narrow}
        .route=${this._route}
        .panel=${this.panel}
      ></switch-manager-index>
    `:j`<div class="loading">Loading…</div>`}async firstUpdated(){this.hass.loadFragmentTranslation("config"),this.hass.loadBackendTranslation("title"),this.hass.loadBackendTranslation("device_automation"),this.hass.loadBackendTranslation("config"),this.hass.loadBackendTranslation("services"),this.hass.loadBackendTranslation("selector"),this.hass.loadBackendTranslation("entity_component"),this._applyTheme();try{await async function(t){if(t.every(t=>customElements.get(t)))return;await ft(customElements.whenDefined("partial-panel-resolver"),"waiting for partial-panel-resolver");const e=document.createElement("partial-panel-resolver"),i=[{url_path:"tmp",component_name:"config"}];let s;if("function"==typeof e._getRoutes)s=e._getRoutes(i);else{if("function"!=typeof e._updateRoutes)throw new Error("partial-panel-resolver has neither _getRoutes nor _updateRoutes");e.hass={panels:i,auth:{},config:{state:"RUNNING"}},e._updateRoutes(),s=e.routerOptions}const o=s?.routes?.tmp;if(!o?.load)throw new Error("no tmp route in partial-panel-resolver");await ft(o.load(),"loading the config panel"),await ft(customElements.whenDefined("ha-panel-config"),"waiting for ha-panel-config");const r=document.createElement("ha-panel-config"),n=r.routerOptions?.routes?.automation;if(!n?.load)throw new Error("no automation route in ha-panel-config");await ft(n.load(),"loading the automation editor");const a=t.filter(t=>!customElements.get(t));if(a.length)throw new Error(`Failed to load components: ${a.join(", ")}`)}(ti)}catch(t){console.error("switch_manager: loadHaComponents failed",t)}this._componentsLoaded=!0,await this.updateComplete,this._restoreView(),this._touch()}updated(t){super.updated(t);const e=t.get("hass");e&&e.themes!==this.hass.themes&&this._applyTheme()}provideHass(t){t.hass=this.hass}_applyTheme(){this.style.backgroundColor="var(--primary-background-color)",this.style.color="var(--primary-text-color)",this.style.fontFamily="var(--ha-font-family-body, Roboto, sans-serif)"}static{this.styles=n`
    :host {
      display: block;
    }
    .loading {
      padding: 24px;
      color: var(--secondary-text-color);
    }
  `}};t([_t({attribute:!1})],ni.prototype,"hass",void 0),t([_t({type:Boolean})],ni.prototype,"narrow",void 0),t([_t({attribute:!1})],ni.prototype,"panel",void 0),t([mt()],ni.prototype,"_params",void 0),t([mt()],ni.prototype,"_componentsLoaded",void 0),t([_t({attribute:!1})],ni.prototype,"route",null),ni=t([pt("switch-manager-panel")],ni);let ai=class extends ht{constructor(){super(...arguments),this._area=""}showDialog(t){Ot(this),this._params=t,this._area=t.config?.area||""}isDirty(){return!!this._params&&this._area!==(this._params.config?.area||"")}closeDialog(){this._params&&(this._params=void 0,Bt(this))}render(){if(!this._params)return j``;const t=Object.values(this._params.areas||{}).sort((t,e)=>String(t.name).localeCompare(String(e.name))),e=t.some(t=>t.area_id===this._area);return j`
      <switch-manager-dialog @closed=${this.closeDialog} heading="Room">
        <select
          class="select"
          .value=${this._area}
          @change=${t=>this._area=t.target.value}
        >
          <option value="" ?selected=${""===this._area}>No room</option>
          ${this._area&&!e?j`<option value=${this._area} selected>
                ${this._area} (unknown)
              </option>`:""}
          ${t.map(t=>j`<option
              value=${t.area_id}
              ?selected=${t.area_id===this._area}
            >
              ${t.name}
            </option>`)}
        </select>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
        <button slot="actions" class="primary" @click=${this._save}>Save</button>
      </switch-manager-dialog>
    `}_save(){this._params?.update?.({area:this._area||null}),this.closeDialog()}static{this.styles=n`
    .select {
      width: 100%;
      box-sizing: border-box;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
    .select:focus {
      outline: none;
      border-color: var(--primary-color);
    }
  `}};t([mt()],ai.prototype,"_params",void 0),t([mt()],ai.prototype,"_area",void 0),ai=t([pt("switch-manager-dialog-set-room")],ai);var li=Object.freeze({__proto__:null,get SwitchManagerDialogSetRoom(){return ai}});let ci=class extends ht{showDialog(t){Ot(this),this._params=t}closeDialog(){this._params&&(this._params=void 0,Bt(this))}render(){return this._params?j`
      <switch-manager-dialog
        @closed=${this._dismiss}
        .heading=${this._params.title||"Confirm"}
      >
        <div>${this._params.text||""}</div>
        ${this._params.prompt?j`<input
              id="prompt-input"
              class="text-input"
              type="text"
              .value=${this._params.promptValue||""}
            />`:""}
        <button slot="actions" @click=${this._dismiss}>
          ${this._params.dismissText||"Cancel"}
        </button>
        <button
          slot="actions"
          @click=${this._confirm}
          class=${this._params.destructive?"destructive":"primary"}
        >
          ${this._params.confirmText||"OK"}
        </button>
      </switch-manager-dialog>
    `:j``}_dismiss(){this._params?.cancel?.(),this.closeDialog()}_confirm(){this._params?.confirm?.(),this.closeDialog()}static{this.styles=n`
    .text-input {
      width: 100%;
      box-sizing: border-box;
      margin-top: 8px;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
  `}};t([mt()],ci.prototype,"_params",void 0),ci=t([pt("switch-manager-dialog-confirm")],ci);var hi=Object.freeze({__proto__:null,get SwitchManagerDialogConfirm(){return ci}});const di="__all__",pi="__custom__";let ui=class extends ht{constructor(){super(...arguments),this._rows=[""],this._target=0,this._waiting=!1,this._others=[],this._discovered=[],this._listening=!1,this._instances=[],this._instanceChoice=di,this._customBaseTopic="",this._instancesLoading=!1,this._error=""}showDialog(t){Ot(this),this._params=t,this._rows=this._initialRows(),this._target=0,this._waiting=!1,this._others=[],this._discovered=[],this._instances=[],this._instanceChoice=di,this._customBaseTopic="",this._error="",this.hass=this.parentElement?.hass||document.querySelector("home-assistant")?.hass,this._loadOthers(),t.blueprint?.is_zigbee2mqtt?this._loadInstances().then(()=>this._startDiscovery()):this._startDiscovery()}_initialRows(){return[this._params.identifier||"",...!this._params.single&&this._params.extra_identifiers||[]]}async _loadOthers(){try{const t=await this.hass.callWS({type:kt("configs")});this._others=Object.values(t.configs)}catch{}}async _loadInstances(){this._instancesLoading=!0;try{const t=await this.hass.callWS({type:kt("zigbee2mqtt/instances")});this._instances=t.instances||[]}catch{this._instances=[]}finally{this._instancesLoading=!1}}_baseTopics(){if(this._params?.blueprint?.is_zigbee2mqtt){if(this._instanceChoice===pi){const t=this._customBaseTopic.trim().replace(/^\/+|\/+$/g,"");return t?[t]:void 0}return this._instanceChoice===di?this._instances.length?this._instances:void 0:[this._instanceChoice]}}_discoveryTopics(){const t=this._params?.blueprint?.mqtt_topic_format||"",e=this._baseTopics();if(!e)return[t];const i=t.split("/").slice(1).join("/");return e.map(t=>i?`${t}/${i}`:t)}_onInstanceChange(t){this._instanceChoice=t.target.value,this._restartDiscovery()}_onCustomBaseTopicChange(t){this._customBaseTopic=t.target.value,this._restartDiscovery()}_restartDiscovery(){this._stopDiscovery(),this._discovered=[],this._startDiscovery()}isDirty(){return!!this._params&&JSON.stringify(this._rows)!==JSON.stringify(this._initialRows())}closeDialog(){this._close(!1)}_close(t){if(!this._params)return;this._stopDiscovery();const e=this._params;this._params=void 0,e.onClose?.(t),Bt(this)}async _startDiscovery(){const t=this._params.blueprint;if(t){this._listening=!0;try{this._unsubscribe=await this.hass.connection.subscribeMessage(t=>{t.identifier&&!this._discovered.some(e=>e.identifier===t.identifier)&&(this._discovered=[...this._discovered,{identifier:t.identifier,name:t.name}]),!t.identifier||!this._waiting&&this._rows[this._target]||this._takenElsewhere(t.identifier)||this._selectIdentifier(t.identifier)},{type:kt("blueprints/auto_discovery"),blueprint_id:t.id,...this._baseTopics()?{base_topics:this._baseTopics()}:{}})}catch{this._listening=!1}}}_stopDiscovery(){this._unsubscribe?.(),this._unsubscribe=void 0,this._listening=!1}render(){return this._params?j`
      <switch-manager-dialog
        @closed=${this.closeDialog}
        heading="Switch Identifier"
      >
        <div class="content">
          ${this._rows.map((t,e)=>this._renderRow(t,e))}
          ${this._params.single?"":j`<button class="add" @click=${this._addRow}>
                  Add identifier
                </button>
                ${this._rows.length>1?j`<div class="identifier-ref hint">
                      Each of these devices runs this switch's actions.
                    </div>`:""}`}
          ${this._error?j`<div class="error">${this._error}</div>`:""}
          ${this._params.required&&!this._rows[0]?j`<div class="identifier-ref hint">
                A switch needs an identifier before it can be saved. Press a
                button on the switch and pick it from the list below, or type
                the identifier yourself.
              </div>`:""}

          ${"event_entity"===this._params.blueprint?.event_type?j`<div class="identifier-ref">
                Identifier is the Home Assistant <b>device id</b> of the remote;
                its <code>event.*</code> entities are used.
                |
                <a href="/config/devices/dashboard" target="_blank" rel="noreferrer"
                  >Devices</a
                >
              </div>`:this._params.blueprint?.mqtt_topic_format?j`${this._params.blueprint.is_zigbee2mqtt?this._renderInstanceSelector():""}
                <div class="identifier-ref">
                  MQTT Discovery Topic${this._discoveryTopics().length>1?"s":""}:
                  <b>${this._discoveryTopics().join(", ")}</b>
                  |
                  <a href="/config/mqtt" target="_blank" rel="noreferrer"
                    >MQTT Tool</a
                  >
                </div>`:this._params.blueprint?.event_type?j`<div class="identifier-ref">
                Event Type: <b>${this._params.blueprint.event_type}</b>
                |
                <a href="/developer-tools/event" target="_blank" rel="noreferrer"
                  >Event Tool</a
                >
              </div>`:""}

          ${this._listening?j`
                <div class="discovery">
                  <p>
                    Press a button on your switch to auto-discover its
                    identifier${this._rows.length>1?` for row ${this._target+1}`:""}...
                  </p>
                  <div class="spinner"></div>
                  ${this._discovered.length?j`
                        <div class="discovered-list">
                          ${this._discovered.map(t=>j`
                              <div
                                class="list-item ${this._rows.includes(t.identifier)?"selected":""}"
                                @click=${()=>this._selectIdentifier(t.identifier)}
                              >
                                ${t.name?j`<b>${t.name}</b>
                                      <span class="list-item-sub">${t.identifier}</span>`:t.identifier}
                              </div>
                            `)}
                        </div>
                      `:""}
                </div>
              `:""}
        </div>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
        <button slot="actions" class="primary" @click=${this._save}>Save</button>
      </switch-manager-dialog>
    `:j``}_renderInstanceSelector(){return this._instancesLoading?j`<div class="identifier-ref">Looking for Zigbee2MQTT instances...</div>`:j`
      <div class="instance-select">
        <label>
          Zigbee2MQTT instance
          <select .value=${this._instanceChoice} @change=${this._onInstanceChange}>
            ${this._instances.length?j`<option value=${di}>
                    All (${this._instances.length} found)
                  </option>
                  ${this._instances.map(t=>j`<option value=${t}>${t}</option>`)}`:j`<option value=${di}>
                  Default (${"zigbee2mqtt"})
                </option>`}
            <option value=${pi}>Custom base topic...</option>
          </select>
        </label>
        ${this._instanceChoice===pi?j`<input
              class="text-input"
              type="text"
              placeholder="Base topic, e.g. zigbee2mqtt"
              .value=${this._customBaseTopic}
              @change=${this._onCustomBaseTopicChange}
            />`:""}
        ${this._instances.length?"":j`<div class="identifier-ref hint">
              No Zigbee2MQTT instance detected on the broker (no retained
              <code>+/bridge/state</code>). Listening on the blueprint default;
              pick "Custom base topic..." if yours differs.
            </div>`}
      </div>
    `}_renderRow(t,e){const i=this._params.single,s=this._rows.length>1,o=qt(this._others,this._params.blueprint?.id,this._params.switch_id,t);return j`
      <div class="row ${s&&e===this._target?"target":""}">
        <input
          class="text-input"
          type="text"
          placeholder="Identifier"
          aria-label=${e?`Identifier ${e+1}`:"Identifier"}
          .value=${t}
          @focus=${()=>{this._target=e,this._waiting=!1}}
          @input=${t=>this._setRow(e,t.target.value)}
        />
        ${!i&&this._listening?j`<button
              class="detect"
              aria-pressed=${this._waiting&&this._target===e}
              @click=${()=>{this._target=e,this._waiting=!0}}
            >
              Detect
            </button>`:""}
        ${!i&&s?j`<button
              class="remove"
              aria-label="Remove identifier ${e+1}"
              @click=${()=>this._removeRow(e)}
            >
              ✕
            </button>`:""}
      </div>
      ${o.length?j`<div class="warning">
            Also used by ${o.join(", ")}: both will run.
          </div>`:""}
    `}_setRow(t,e){this._rows=this._rows.map((i,s)=>s===t?e:i),this._error=""}_addRow(){this._rows=[...this._rows,""],this._target=this._rows.length-1,this._waiting=!1,this._error=""}_removeRow(t){this._rows=this._rows.filter((e,i)=>i!==t),this._target>t&&this._target--,this._target=Math.min(this._target,this._rows.length-1),this._waiting=!1,this._error=""}_takenElsewhere(t){return this._rows.some((e,i)=>i!==this._target&&e.trim()===t)||!!this._params.exclude?.includes(t)}_selectIdentifier(t){this._waiting=!1,this._takenElsewhere(t)?this._error="That identifier is already listed.":this._setRow(this._target,t)}_save(){const t=this._rows.map(t=>t.trim());if(1===t.length&&!t[0])return void(this._error="Enter an identifier or press a button on the switch and select it below.");if(t.some(t=>!t))return void(this._error="Fill in or remove the empty identifier.");const e=[...t,...this._params.exclude||[]];new Set(e).size===e.length?(this._params?.update?.({identifier:t[0],extra_identifiers:t.slice(1)}),this._close(!0)):this._error="The same identifier is listed twice."}static{this.styles=n`
    .content {
      min-width: 0;
    }
    .row {
      display: flex;
      gap: 6px;
      margin-bottom: 8px;
    }
    .row.target .text-input {
      border-color: var(--primary-color);
    }
    .row button {
      flex-shrink: 0;
    }
    .row button,
    .add {
      min-height: 44px;
      min-width: 44px;
      padding: 0 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      cursor: pointer;
    }
    .row button[aria-pressed="true"] {
      border-color: var(--primary-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .warning {
      margin: -2px 0 8px;
      font-size: 0.9em;
      color: var(--warning-color, #b26a00);
      overflow-wrap: anywhere;
    }
    .text-input {
      min-width: 0;
      width: 100%;
      box-sizing: border-box;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
    .text-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .instance-select {
      margin-top: 16px;
    }
    .instance-select label {
      display: block;
      font-size: 0.9em;
      color: var(--secondary-text-color);
    }
    .instance-select select {
      display: block;
      width: 100%;
      box-sizing: border-box;
      margin-top: 4px;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
    .instance-select select:focus {
      outline: none;
      border-color: var(--primary-color);
    }
    .instance-select .text-input {
      margin-top: 8px;
    }
    .identifier-ref.hint {
      margin-top: 8px;
    }
    .error {
      margin-top: 8px;
      font-size: 0.9em;
      color: var(--error-color, #db4437);
    }
    .identifier-ref {
      margin-top: 16px;
      overflow-wrap: anywhere;
      font-size: 0.9em;
      color: var(--secondary-text-color);
    }
    .identifier-ref a {
      color: var(--primary-color);
    }
    .discovery {
      margin-top: 16px;
      text-align: center;
    }
    .discovered-list {
      margin-top: 8px;
      text-align: left;
    }
    .list-item {
      cursor: pointer;
      padding: 12px 8px;
      border-radius: 4px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      margin-top: 4px;
    }
    .list-item.selected {
      border-color: var(--primary-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .list-item-sub {
      display: block;
      font-size: 0.8em;
      color: var(--secondary-text-color);
      word-break: break-all;
    }
    .list-item:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .spinner {
      width: 32px;
      height: 32px;
      margin: 12px auto;
      border: 3px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-top-color: var(--primary-color);
      border-radius: 50%;
      animation: spin 0.9s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `}};t([mt()],ui.prototype,"_params",void 0),t([mt()],ui.prototype,"_rows",void 0),t([mt()],ui.prototype,"_target",void 0),t([mt()],ui.prototype,"_waiting",void 0),t([mt()],ui.prototype,"_others",void 0),t([mt()],ui.prototype,"_discovered",void 0),t([mt()],ui.prototype,"_listening",void 0),t([mt()],ui.prototype,"_instances",void 0),t([mt()],ui.prototype,"_instanceChoice",void 0),t([mt()],ui.prototype,"_customBaseTopic",void 0),t([mt()],ui.prototype,"_instancesLoading",void 0),t([mt()],ui.prototype,"_error",void 0),ui=t([pt("switch-manager-dialog-identifier-auto-discovery")],ui);var gi=Object.freeze({__proto__:null,get SwitchManagerDialogIdentifierAutoDiscovery(){return ui}});let _i=class extends ht{constructor(){super(...arguments),this._name="",this._description=""}showDialog(t){Ot(this),this._params=t,this._name=t.config?.name||"",this._description=t.config?.description||""}isDirty(){const t=this._params?.config;return!!t&&(this._name!==(t.name||"")||this._description!==(t.description||""))}closeDialog(){this._close(!1)}_close(t){if(!this._params)return;const e=this._params;this._params=void 0,e.onClose?.(t),Bt(this)}render(){return this._params?j`
      <switch-manager-dialog @closed=${this.closeDialog} heading="Rename Switch">
        <input
          class="text-input"
          type="text"
          placeholder="Name"
          .value=${this._name}
          autofocus
          @input=${t=>this._name=t.target.value}
        />
        <input
          class="text-input description"
          type="text"
          placeholder="Description (optional)"
          .value=${this._description}
          @input=${t=>this._description=t.target.value}
        />
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
        <button slot="actions" class="primary" @click=${this._save}>Save</button>
      </switch-manager-dialog>
    `:j``}_save(){this._name.trim()&&this._params?.update?.({name:this._name.trim(),description:this._description.trim()||null}),this._close(!0)}static{this.styles=n`
    .text-input {
      width: 100%;
      box-sizing: border-box;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 8px;
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font: inherit;
    }
    .text-input.description {
      margin-top: 8px;
    }
    .text-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }
  `}};t([mt()],_i.prototype,"_params",void 0),t([mt()],_i.prototype,"_name",void 0),t([mt()],_i.prototype,"_description",void 0),_i=t([pt("switch-manager-dialog-rename-switch")],_i);var mi=Object.freeze({__proto__:null,get SwitchManagerDialogRenameSwitch(){return _i}});let bi=class extends ht{constructor(){super(...arguments),this._switches=[],this._copyVariables=!0,this._loading=!1,this._error=""}showDialog(t){Ot(this),this._params=t,this.hass=this.parentElement?.hass||document.querySelector("home-assistant")?.hass,this._loadSwitches()}closeDialog(){if(!this._params)return;const t=this._params;this._params=void 0,this._switches=[],t.onClose?.(),Bt(this)}async _loadSwitches(){this._loading=!0,this._error="";try{const t=await this.hass.callWS({type:kt("copy_from_list"),blueprint_id:this._params.blueprint_id,skip_config_id:this._params.current_switch_id||""});this._switches=t.switches}catch(t){this._error=t?.message||"Could not load switches"}this._loading=!1}render(){return this._params?j`
      <switch-manager-dialog @closed=${this.closeDialog} heading="Copy From">
        <div class="content">
          ${this._loading?j`<p>Loading…</p>`:this._error?j`<p>${this._error}</p>`:0===this._switches.length?j`<p>No other switches with this blueprint found.</p>`:j`
                <label class="checkbox">
                  <input
                    type="checkbox"
                    .checked=${this._copyVariables}
                    @change=${t=>this._copyVariables=t.target.checked}
                  />
                  Copy variables
                </label>
                <div class="switch-list">
                  ${this._switches.map(t=>j`
                      <div
                        class="list-item"
                        @click=${()=>this._selectSwitch(t)}
                      >
                        ${t.name}
                      </div>
                    `)}
                </div>
              `}
        </div>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
      </switch-manager-dialog>
    `:j``}_selectSwitch(t){this._params?.update?.({buttons:JSON.parse(JSON.stringify(t.buttons)),variables:!!this._copyVariables&&JSON.parse(JSON.stringify(t.variables||{})),lights:Object.keys(t.lights?.leds??t.lights?.flash??{}).length?JSON.parse(JSON.stringify(t.lights)):void 0}),this.closeDialog()}static{this.styles=n`
    .content {
      min-width: 0;
    }
    .switch-list {
      margin-top: 8px;
    }
    .list-item {
      cursor: pointer;
      padding: 14px 8px;
      border-top: 1px solid var(--divider-color);
    }
    .list-item:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.1));
    }
    .checkbox {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
      cursor: pointer;
    }
  `}};t([mt()],bi.prototype,"_params",void 0),t([mt()],bi.prototype,"_switches",void 0),t([mt()],bi.prototype,"_copyVariables",void 0),t([mt()],bi.prototype,"_loading",void 0),t([mt()],bi.prototype,"_error",void 0),bi=t([pt("switch-manager-dialog-copy-from")],bi);var fi=Object.freeze({__proto__:null,get SwitchManagerDialogCopyFrom(){return bi}});let vi=class extends ht{constructor(){super(...arguments),this._variables={}}showDialog(t){Ot(this),this._params=t,this._variables=JSON.parse(JSON.stringify(t.config?.variables||{})),this.updateComplete.then(()=>this._yamlEditor?.setValue(this._variables))}isDirty(){return!!this._params&&JSON.stringify(this._variables)!==JSON.stringify(this._params.config?.variables||{})}closeDialog(){if(!this._params)return;const t=this._params;this._params=void 0,t.onClose?.(),Bt(this)}render(){return this._params?j`
      <switch-manager-dialog @closed=${this.closeDialog} heading="Variables">
        <div class="content">
          <ha-yaml-editor
            .defaultValue=${this._variables}
            @value-changed=${t=>this._variables=t.detail.value}
          ></ha-yaml-editor>
        </div>
        <button slot="actions" @click=${this.closeDialog}>Cancel</button>
        <button slot="actions" class="primary" @click=${this._save}>Save</button>
      </switch-manager-dialog>
    `:j``}_save(){this._params?.update?.({variables:this._variables}),this.closeDialog()}static{this.styles=n`
    .content {
      min-width: 0;
    }
  `}};t([mt()],vi.prototype,"_params",void 0),t([mt()],vi.prototype,"_variables",void 0),t([bt("ha-yaml-editor")],vi.prototype,"_yamlEditor",void 0),vi=t([pt("switch-manager-dialog-variables-editor")],vi);var wi=Object.freeze({__proto__:null,get SwitchManagerDialogVariablesEditor(){return vi}});export{ni as SwitchManagerPanel};
