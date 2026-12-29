// 每幅图独立定义渐变。保留原始尺寸供居中和平铺使用，拉伸时允许改变宽高比。
function preset(id, name, sky, artwork) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" preserveAspectRatio="none">
        ${gradient('sky', sky)}
        <rect width="1600" height="1000" fill="url(#sky)"/>
        ${artwork}
    </svg>`;
    const encoded = encodeURIComponent(svg.replace(/>\s+</g, '><')).replaceAll('(', '%28').replaceAll(')', '%29');
    return {id: 'preset-' + id, name, url: 'data:image/svg+xml,' + encoded};
}

function gradient(id, colors, direction = 'x2="0" y2="1"') {
    return `<linearGradient id="${id}" ${direction}>${colors.map((color, i) =>
        `<stop offset="${i / (colors.length - 1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
}

function sun(x, y, r, color) {
    return `<radialGradient id="halo">
        <stop stop-color="#${color}" stop-opacity=".64"/><stop offset="1" stop-color="#${color}" stop-opacity="0"/>
    </radialGradient>
    <circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="url(#halo)"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#${color}"/>`;
}

export const wallpaperPresets = [
    preset('dunes', '落日沙丘', ['272442', '784356', 'dc795a', 'f8bc77'], `
        ${sun(1230, 393, 94, 'ffdda1')}
        ${gradient('sand', ['f7a75d', 'a83944', '4c203c'], 'x2=".25" y2=".9"')}
        ${gradient('shade', ['8f3945', '491e3a', '1f152d'])}
        <path fill="#a45046" d="M0 454Q155 372 467 477T974 490Q1235 456 1600 392V1000H0Z"/>
        <path fill="url(#sand)" d="M0 533C280 530 397 426 555 454S986 687 1600 453V1000H0Z"/>
        <path fill="url(#shade)" d="M0 533C280 530 397 426 555 454C433 459 460 639 179 705H0Z"/>
        <path fill="#f5955b" d="M1600 469C1344 417 1123 538 970 626L1600 775Z"/>
        <path fill="url(#shade)" d="M1600 469C1499 445 1404 457 1333 475Q1455 465 1360 591T1600 786Z"/>
        <path fill="url(#sand)" d="M0 590C507 799 797 509 1055 576S1422 775 1600 705V1000H0Z"/>
        <path fill="url(#shade)" d="M0 590C507 799 797 509 1055 576C894 556 899 753 531 812L0 899Z"/>
        <path fill="#ef8553" d="M0 748C346 859 613 834 939 736Q1263 634 1600 684V1000H0Z"/>
        <path fill="url(#shade)" d="M0 748C346 859 613 834 939 736Q1212 651 1453 670C1104 684 1277 834 711 1010H0Z"/>
        <path fill="#2c182d" d="M0 931C569 752 790 1072 1600 748V1000H0Z"/>`),

    preset('mist', '雾隐青山', ['082e39', '31625f', '87a48d', '235755'], `
        ${sun(468, 348, 56, 'e8edc9')}
        ${gradient('mist', ['215155', '577d70', '86a595'])}
        ${gradient('hills', ['123e45', '48736a'])}
        <path fill="url(#mist)" d="M0 340L102 378L164 365L214 385L263 429L322 450L377 436L470 499L586 467L650 494L782 445L838 452L957 374L1003 385L1085 346L1166 390L1246 379L1435 481L1600 477V772H0Z"/>
        <path fill="url(#hills)" d="M0 407L102 344L197 408L231 411L354 543L458 593L564 581L741 694L0 912Z"/>
        <path fill="url(#mist)" d="M1600 299L1520 352L1464 344L1272 488L1210 506L1153 542L1103 532L978 606L767 639L495 806H1600Z"/>
        <path fill="url(#hills)" d="M0 604L132 517L211 527L328 641L552 683L648 735L1074 842H0Z"/>
        <path fill="#19484a" d="M1600 513L1512 443L1347 532L1288 630L1172 655L1040 759L566 850H1600Z"/>
        <path fill="#0c323a" d="M0 651Q248 623 614 847L1600 946V1000H0Z"/>
        <path fill="#072631" d="M1600 594L1468 641L1393 746L1031 837L873 903L272 1000H1600Z"/>
        <path fill="none" stroke="#143c3c" stroke-width="3" d="M572 404q17-6 25 8q8-17 22-17m19-28q16 2 18 12q9-10 22-7m-37 62q9-2 16 6q3-10 15-11"/>`),

    preset('aurora', '极光之夜', ['080e2b', '193462', '327887', '292359'], `
        <pattern id="stars" width="355" height="249" patternUnits="userSpaceOnUse">
            <path stroke="#e1faff" stroke-linecap="round" stroke-width="2" d="M29 38h0M154 9h0M296 63h0M316 222h0M8 199h0M276 114h0M144 172h0M220 207h0M64 129h0M101 185h0"/>
            <circle cx="203" cy="72" r="2" fill="#fff"/>
        </pattern>
        <rect width="1600" height="610" fill="url(#stars)" opacity=".65"/>
        <linearGradient id="light" x2=".22" y2="1">
            <stop stop-color="#5044cf" stop-opacity="0"/><stop offset=".6" stop-color="#1064ac" stop-opacity=".1"/>
            <stop offset=".9" stop-color="#27d6ca" stop-opacity=".48"/><stop offset="1" stop-color="#55ffd4"/>
        </linearGradient>
        <path fill="url(#light)" opacity=".44" d="M0 505C491 641 775 186 1056 425S1339 290 1600 226V-90H0Z"/>
        <path fill="url(#light)" opacity=".72" d="M0 594C432 666 804 118 1128 386S1294 256 1600 149V-220H0Z"/>
        <path fill="url(#light)" opacity=".46" d="M0 612C538 600 825 76 1155 357S1281 172 1600 109V-361H0Z"/>
        <path stroke="#c9faff" d="M322 273l189-89m-29 19 73-35"/>
        <path fill="#364775" d="M0 684L274 520L310 564L460 612L697 500L773 567L818 553L975 603L1201 486L1229 517L1361 573L1600 389V1000H0Z"/>
        <path fill="#8eb6d3" d="M460 612L697 500L652 546L628 542L626 561ZM975 603L1201 486L1171 529L1151 523L1132 549Z"/>
        <path fill="#192c50" d="M0 443L369 644L472 627L709 706L859 609L926 634L1000 609L1220 676L1600 449V1000H0Z"/>
        <path fill="#0b1731" d="M0 509L256 707L494 755L832 835L1062 771L1217 757L1600 567V1000H0Z"/>`),

    preset('beacon', '灯塔暮色', ['232350', '643f83', 'e8858a', 'ffa47e'], `
        ${gradient('sea', ['875283', '322c60', '12152f'])}
        ${sun(1052, 569, 130, 'ffb386')}
        <path fill="#b66282" d="M0 548L225 566L301 546L490 592L728 607L0 667Z"/>
        <path fill="url(#sea)" d="M0 606H1600V1000H0Z"/>
        <path fill="none" stroke="#ffb48c" stroke-width="4" opacity=".68" d="M910 612h274M947 620h143m20 0h59M972 630h152m-219 0h47M976 646h105m8 0h48M955 662h66m23 0h60M995 684h140M972 705h90M1074 724h66M1006 759h93"/>
        <path fill="#3a305d" d="M0 516L114 563L213 565L426 633L624 655H0Z"/>
        <g fill="#1a1732">
            <path d="M1600 552L1483 617L1439 613L1339 657L1313 712L1230 740L1138 852L1000 908L888 1000H1600Z"/>
            <path d="M1342 678L1364 470H1404L1422 678ZM1350 468h68v9h-68ZM1359 469v-41h49v41ZM1350 429l34-22 34 22Z"/>
            <path fill="#ffc994" d="M1366 432h35v31h-35ZM1380 512h7v16h-7Zm0 52h7v16h-7Z"/>
        </g>
        <path fill="#ffe2af" opacity=".16" d="M1366 445L591 327L576 447L1366 454Z"/>`),

    preset('silk', '鎏金流纹', ['0f1728', '242739', '454050', '171929'], `
        ${gradient('fold', ['7c5d43', 'f3ce98', 'a77a52', '543c39', 'cda673'], 'x2="1" y2="0"')}
        ${gradient('silk', ['4a536b', '212636', '090f1a'], 'x2=".24" y2=".92"')}
        <path fill="url(#fold)" d="M0 179C519 696 1016 53 1600 307V1000H0Z"/>
        <path fill="url(#silk)" d="M0 183C469 674 1016 66 1600 338V1000H0Z"/>
        <path fill="url(#fold)" d="M0 577C662 192 803 1074 1600 144V1000H0Z"/>
        <path fill="url(#silk)" d="M0 584C625 253 869 1081 1600 148V1000H0Z"/>
        <path fill="url(#fold)" d="M0 274C777 1181 1143 121 1600 697V1000H0Z"/>
        <path fill="url(#silk)" d="M0 286C766 1164 1159 176 1600 717V1000H0Z"/>
        <path fill="none" stroke="#ffdda4" opacity=".6" d="M0 302C757 1174 1177 194 1600 744M0 145C516 690 988 21 1600 268M331 1000C711 559 1284 1062 1600 327"/>
        <path fill="url(#silk)" d="M480 1000C746 659 1360 1110 1600 337V1000Z"/>`),
];
