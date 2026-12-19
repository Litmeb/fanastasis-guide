// Chapters follow the playable event pages. Links use map coordinates or item
// references, not point IDs, which can change when the atlas is rebuilt.
const endingChapters=[
  {
    id:'gate',name:'牢狱之间的北门',icon:'DoorOpen',
    intro:'四颗宝珠开门，艾梅尔妲的生死和新禁术决定门后能做什么。想看齐四条路线，先在咏唱之间动手前留档。',
    steps:[
      ['放置四颗记忆宝珠','从下列四处的门选「钻过去」，在记忆中取得宝珠。回牢狱之间，按从左到右的顺序放置憎恶、悲哀、苦闷、孤独。开门只计放置，不必再窥视。',
        [['憎恶 · 卡农之棺',571,22,15],['悲哀 · 中央祠堂',642,33,14],['苦闷 · 秘密基地',516,6,3],['孤独 · 保管库',520,12,6],
          ['憎恶祭坛',518,12,6],['悲哀祭坛',518,13,7],['苦闷祭坛',518,17,7],['孤独祭坛',518,18,6]]],
      ['决定艾梅尔妲的生死','想走圣人线，保留红眼少女的性命，直接去北门。其余路线在咏唱之间选「杀」并战胜艾梅尔妲。此时可以直接走消灭线；想看崩坏或新生，先留下另一份存档。',
        [['艾梅尔妲',628,11,7],['北门',518,15,5]]],
      ['崩坏与新生 · 收集四个真实和构筑图','击败艾梅尔妲后，在咏唱之间取再诞的真实、亚兹兰的魔法钥匙。用钥匙开研究设施的门，房内有王国的真实和禁术的构筑图。另两颗在古代遗迹和圣堂的大洞。',
        [947,['亚兹兰的魔法钥匙',628,14,10],['研究设施的门',240,29,19],948,909,945,946]],
      ['崩坏与新生 · 展开新禁术','从咏唱之间北侧经入口到魔法阵之间，在四座祭坛分别放置真实宝珠。确认牢狱之间四颗宝珠也已放好，带着构筑图回到艾梅尔妲原处，再调查一次选「展开新的禁术」。只收齐物品不会自动展开。',
        [['禁术',629,12,6],['圣人',629,13,7],['王国',629,17,7],['再诞',629,18,6],['展开禁术',628,11,7]]],
      ['前往门的另一边','到牢狱之间北门选择「前往门的另一边」。与枯竭的阿尔弗雷德互动，按目标选择；选「杀」还须战胜他。最后调查更北侧的出口（11, 3），结局才会触发。',
        [['北门',518,15,5],['圣人线',645,11,7],['消灭线',660,11,7],['崩坏与新生',659,11,7]]]
    ],
    branches:[
      ['圣人','艾梅尔妲存活 → 杀死阿尔弗雷德。','终局'],
      ['消灭','击败艾梅尔妲，未展开新禁术 → 杀死阿尔弗雷德。','终局'],
      ['崩坏','已展开新禁术 → 选「杀」并战胜阿尔弗雷德。','终局'],
      ['新生','已展开新禁术 → 选「让灵魂合而为一」。转移到人造人身上，继续去放魔之塔。','继续']
    ]
  },
  {
    id:'abyss',name:'魔界的尽头',icon:'Milestone',prev:'gate',
    intro:'前提是新生。亚兹兰战后第一次出现片尾时仍有后续，保留片尾提供的存档。',
    steps:[
      ['穿过放魔之门','获得肉身后，调查放魔之塔顶端的水晶，穿过魔界的大洞，沿南侧出口一直下到魔界的尽头。',
        [['塔顶水晶',723,20,19],['大洞最南端',855,22,49]]],
      ['与王国摄政亚兹兰决战','靠近亚兹兰触发战斗。战败有独立尾声；获胜后看完片尾，在存档画面另存，再决定是否「跳下自毁」。',
        [['亚兹兰',856,22,31],['片尾后的抉择',856,15,30]]],
      ['转身后再回来','选「转身离开」会回到大洞，立即向南折返，在原战场拾取「恶魔的证明」。回牢狱之间触发对话，自动获得「报复之心」。',
        [906,725]]
    ],
    branches:[
      ['亚兹兰战败','新生后在魔界的尽头败给亚兹兰，播放战败尾声。','终局'],
      ['跳下自毁','击败亚兹兰 → 片尾后选「跳下自毁」，进入异种时代的尾声。','终局'],
      ['转身离开','击败亚兹兰 → 片尾后选「转身离开」，可继续追查放魔契约。','继续']
    ]
  },
  {
    id:'pact',name:'放魔契约与献寿',icon:'ScrollText',prev:'abyss',
    intro:'要看两种献寿结局，请在第三名魔女被击败前留档。要继续走捕获路线，先拿模糊的头骨，别急着交证。',
    steps:[
      ['进入魔女村诺坎珐','在古代遗迹取异界宝珠，放到牢狱之间南侧祭坛，用旁边的传送阵到魔界门。带恶魔的证明通过守卫，向北穿过小庭园，从恶魔镇东侧走魔女之道。抵达村子后可开启返回小庭园的捷径。',
        [944,['异界祭坛',518,15,33],['魔界门守卫',836,13,11],['魔女之道入口',837,39,16],['村内捷径',949,11,5]]],
      ['先向魔女帝打听','从村子北端进馆，找拉兹莉雅选「想关闭放魔之门」，听完说明取得「坚定之心」。接着可从馆外东侧去找凯瑟琳，问「关于王国防卫协会」，取得魔女的魔法钥匙。',
        [['拉兹莉雅',951,10,7],['凯瑟琳',526,57,7]]],
      ['取放魔契约之证','在卡农之冠的王之间 1F，调查魔法阵石像的钥匙孔，插入亚兹兰的魔法钥匙，解除封印后拿证。拿证和打听关门的顺序可以互换，两件事都完成后再找拉兹莉雅。',
        [['石像的钥匙孔',968,14,14],905]],
      ['确认三名魔女的击破数','计数来自赛娜、梅朵拉和莉亚德的战斗。赛娜和梅朵拉战后选「算了」也会计入。献寿判定与是否看过魔女之心无关。',
        [['赛娜',739,12,5],['梅朵拉',779,8,5],['莉亚德',827,21,22],['莉亚德 · 解除后',980,21,22]]],
      ['交证并支付代价','选「交出契约之证」→「问代价是什么」→「献出寿命，关闭门扉」→「无妨」。没有头骨会直接进入献寿结局；持有头骨时还会出现一次选择，想献寿就选「接受介错」。',
        [['交证处',951,10,7]]]
    ],
    branches:[
      ['献上寿命','交出放魔契约之证并确认献寿。三名地上魔女尚未全部击败。','终局'],
      ['三魔女击破后献寿','同样确认献寿，但赛娜、梅朵拉、莉亚德已全部击败。','终局']
    ]
  },
  {
    id:'skull',name:'模糊的头骨与捕获',icon:'Gem',prev:'pact',
    intro:'先完成关门问答，暂不交证。「高举模糊的头骨」出现两次，时机决定成败。建议拿到头骨后、与拉兹莉雅对话前另存。',
    steps:[
      ['进入莉亚德的魔法阵','伏龙殿 B9 击败莉亚德可得食龙的钥匙。若要解除熔岩，带蒸发结晶接近她。由南门进入密道，依次用奉龙殿的钥匙、魔女的魔法钥匙通过两道门，向南到 B10。',
        [['蒸发结晶',770,25,38],['莉亚德',827,21,22],['南门',827,21,33],898,['魔女的魔法钥匙',526,57,7],['密道南端',987,18,31]]],
      ['收集八枚异空间的碎片','八处各一枚。被封印的处刑人之室还藏有「半魔的头骨」，别只拿碎片就离开。',
        [910,827]],
      ['制作模糊的头骨','把半魔的头骨放入中央箱，在周围八座祭坛各放一枚碎片。调查北侧石像，输入「拉兹莉雅」并选「启动」。再查中央箱取出模糊的头骨。南门同时打开，可先取莉亚德之心。',
        [['中央箱',986,17,14,'0:949'],['碎片祭坛',986,14,9],['输入名字',986,17,11],['莉亚德之心',986,17,45]]],
      ['等到介错时再举','持证和头骨见拉兹莉雅。先选「交出契约之证」→「问代价是什么」→「献出寿命，关闭门扉」→「无妨」。直到「接受介错」与「高举模糊的头骨」并列时才选后者。捕获后被传送到魔法阵。',
        [['拉兹莉雅',951,10,7],['捕获后的魔法阵',992,17,14]]]
    ],
    branches:[
      ['头骨失败','在最初的对话菜单直接选「高举模糊的头骨」。即使已持有放魔契约之证也会失败。','终局'],
      ['捕获拉兹莉雅','先交证并确认献寿，等到出现「接受介错」时才举头骨。捕获成功还要进行决战。','继续']
    ]
  },
  {
    id:'hunt',name:'狩猎与片尾选择',icon:'Waypoints',prev:'skull',
    intro:'成功捕获后，在莉亚德的魔法阵决战。获胜后可以存档，方便回看亚拉姆的不同对话。',
    steps:[
      ['结束狩猎','对被捕获的拉兹莉雅选「杀死拉兹莉雅」。战败触发狩猎失败；获胜得到拉兹莉雅的心脏，存档后自动前往魔大公的宅邸。',
        [['魔女帝决战',992,17,14]]],
      ['回答魔大公亚拉姆','「卡农王国的复兴」「掌握卡农王国」「没有理由」任选其一。回答会改变对话和尾声，但片尾后都能从以下两个去向中选择。',
        [['亚拉姆的问答',993,12,6]]],
      ['片尾后决定去留','「放弃一切」结束游戏。「踏上无尽之路」返回亚拉姆的宅邸，路亚特尼姆会交给你魔大公之证。要调查圣人契约或开启心之口，选后者。',
        [825]]
    ],
    branches:[
      ['狩猎失败','捕获成功后，在魔法阵的决战中败给拉兹莉雅。','终局'],
      ['放弃一切','战胜拉兹莉雅，片尾后选「放弃一切」，圣人沉睡。','终局'],
      ['踏上无尽之路','战胜拉兹莉雅，片尾后选「踏上无尽之路」，解锁魔女帝战后事件。','继续']
    ]
  },
  {
    id:'revisit',name:'再访之心与圣人契约',icon:'KeyRound',prev:'hunt',
    intro:'从「踏上无尽之路」继续。旧日记给的是追问之心，再访之心来自奥德嘉。沿途还可以提前触碰两处黑火，留给内心深处使用。',
    steps:[
      ['接受巴比伦的邀请','从魔女村南侧到半魔的领域，进北面的家。与半魔首领巴比伦（半魔の長バビロン）交谈。如果从未见过，先完成初次对话，再谈一次，直到他邀请你进房。右侧隐藏房门开启。',
        [['半魔的家入口',952,20,7],['巴比伦',953,31,17],['隐藏房门',953,36,18]]],
      ['读完古老的日志','在隐藏房间调查「旧日记」，选「试着阅读」并读完，得到追问之心。旁边的黑火是另一件事，触碰后解放偏执狂的记忆。',
        [733,['偏执狂的黑火',953,30,4]]],
      ['向奥德嘉追问契约书','从村内西北的门进入魔女之家，先听完奥德嘉在魔女帝死后的首次对话。持追问之心，再交谈选「询问关于圣人契约的事」。结束后再问一次同一问题，在子菜单选「没有契约书吗」，得到再访之心。',
        [['奥德嘉的家',949,13,5],['奥德嘉 · 再访之心',526,9,7,'0:734']]],
      ['用双纹章进入祠堂','月亮纹章由海中魔兽克拉肯掉落，太阳纹章由噬罪者掉落。从海岸洞窟的隐藏通道进小祠堂，经内侧出口到隐藏房间。在十字架上选「试着插进去」，从新开的门进入塞德里克的祠堂。已开门可跳过。',
        [918,919,['隐藏通道',373,19,17],['小祠堂出口',375,6,10],['双纹章机关',530,6,5]]],
      ['从桌子左侧向右推','带再访之心，站在 (5, 13) 向右调查桌子。阿尔弗雷德会自动拼好地板图案，露出通往朋友之间的阶梯。',
        [['祠堂的桌子',111,6,13]]],
      ['读完朋友的笔记','调查桌上老旧的笔记，选「试着阅读」。读完会启动笔记下的机关，穿过门拿到圣人契约之证。别漏掉左侧的黑火，它解放沉默男人的记忆。想看两种毁约结局，先别交证。',
        [['老旧的笔记',473,11,12],['机关门',473,10,11],826,['沉默男人的黑火',473,9,8]]]
    ]
  },
  {
    id:'hearts',name:'四颗魔女之心与心之口',icon:'Sparkles',prev:'hunt',
    intro:'「心脏」解封房门，「之心」放上祭坛。四处都要再调查一次，选择「窥视记忆宝珠」并看完。只放置、重复看同一颗都不算集齐。',
    steps:[
      ['赛娜 · 魔法学院','击败赛娜。由院长室进入洞穴，带赛娜的心脏吹熄烛台，穿过机关门取赛娜之心。回魔女村，用心脏解封东侧的门，在屋内祭坛放置并窥视。',
        [['赛娜',739,12,5],['洞穴入口',738,18,6],['烛台',740,16,17],833,['村内封印',949,21,11],['赛娜祭坛',526,25,7]]],
      ['梅朵拉 · 冰冻的雷德堡','在 3F 击败梅朵拉，调查椅子选「按下」，从左上方的隐藏门到密室取梅朵拉之心。用心脏解封村内的门，放置并窥视。',
        [['梅朵拉',779,8,5],['椅子开关',779,8,4],['隐藏门',779,6,3],834,['村内封印',949,12,13],['梅朵拉祭坛',526,41,7]]],
      ['莉亚德 · 伏龙殿','击败莉亚德，在 B10 完成头骨仪式并从箱子里取出模糊的头骨，南门随之开启。向南取莉亚德之心；捕获后仍可返回同一位置。用心脏解封村内的门，放置并窥视。',
        [['中央箱',986,17,14,'0:949'],['南门',986,17,26],['捕获前取心',986,17,45],['捕获后取心',992,17,45],['村内封印',949,17,17],['莉亚德祭坛',526,9,22]]],
      ['拉兹莉雅 · 魔女帝战后','战胜魔女帝并选「踏上无尽之路」。回馆内吹熄右侧烛台，两侧机关门同时开启。从左门下楼，取拉兹莉雅之心，在同一密室北面的祭坛放置并窥视。',
        [['烛台',951,12,7],['左门',951,6,14],['下楼',951,6,16],836,['拉兹莉雅祭坛',951,10,31]]],
      ['获得内省之心，返回牢狱之间','看完第四段不同的记忆后自动获得「内省之心」。回牢狱之间，等新门开启的提示出现，从最南端进入心之口。这一步不要求再访之心或 37 枚记忆。',
        [['心之口入口',518,15,36]]]
    ]
  },
  {
    id:'mind',name:'心之间与 37 枚记忆',icon:'Grid2X2',prev:'hearts',
    intro:'第一次从心之口向南走。通往内心深处的路在心之间南端，不是心之口中央的传送阵。',
    steps:[
      ['穿过心之道路','从心之口最南端进入心之道路，一路向南到心之间。调查心之间 (16, 20) 的法阵后，心之口 (8, 7) 才能直达这里。',
        [['心之口南端',997,8,14],['心之道路南端',998,12,56],['开启捷径',995,16,20],['返回捷径',997,8,7]]],
      ['逐一展示 37 枚记忆','在对应的紫色魔法阵上选择「展示…的记忆」，每处首次展示会获得一颗对应的心。背包里集齐不等于展示完成。最后一枚「圣人的记忆」就在本室 (17, 21)。',
        [987,['圣人的魔法阵',995,19,18]]],
      ['从南端进入内心深处','37 处全部展示后，中轴线上的通道自动出现。沿通道向南走到尽头进入上层。心之口 (8, 11) 是取泪后从底层开启的回程捷径，不能用它首次进入。',
        [['南端入口',995,16,32],['内心深处上层',948,11,2]]]
    ]
  },
  {
    id:'depths',name:'内心深处与追溯之泪',icon:'Ghost',prev:'mind',
    intro:'四处黑火在新生后便可调查，先触碰也有效。每处都要分三步：在外界触碰黑火 → 到内心深处拾取记忆 → 放到对应祭坛并再次调查，选「窥视记忆宝珠」。',
    steps:[
      ['偏执狂的记忆','接受巴比伦的邀请进入隐藏房间。调查旧日记右边的黑火。回内心深处拾取记忆，在左上祭坛放置并窥视。',
        [['房门',953,36,18],['黑火',953,30,4],838,['左上祭坛',948,9,18]]],
      ['沉默男人的记忆','沿再访之心路线进入朋友之间。调查圣人契约之证左下方的黑火，回内心深处拾取记忆，在右上祭坛放置并窥视。',
        [['祠堂的桌子',111,6,13],['黑火',473,9,8],839,['右上祭坛',948,13,18]]],
      ['帝国的记忆','在混血古监狱查「禁术之房的数字」，输入古代遗迹禁术之间的密码锁。进入古圣之间，走右上隐藏通道拿古圣的钥匙，开铁栅栏门后向北到古圣海岸。调查黑火，回右下祭坛放置并窥视。',
        [['密码线索',497,6,7],['四位密码锁',625,5,7],['右上隐藏通道',496,28,11],899,['铁栅栏门',496,17,9],['黑火',83,12,12],841,['右下祭坛',948,14,20]]],
      ['母亲的记忆','从古圣之间左上隐藏通道查「达卡斯女王的数字」，在地底都市梅尔瓦最南端输入密码。沿密道经遗迹到女王之馆，按右上柱子的凸起，再调查南侧石门。进入古代女王之间触碰黑火，回左下祭坛放置并窥视。',
        [['左上隐藏通道',496,6,11],['密码线索',336,30,27],['梅尔瓦密码锁',13,57,26],['柱子机关',88,16,6],['石门',88,11,19],['黑火',694,7,5],840,['左下祭坛',948,8,20]]],
      ['看完四段记忆，下梯踩踏骸骨','四座祭坛各看一次后，中央南侧 (11, 21) 出现向下的梯子。想兼看无泪结局，请在踩踏前另存。走到底调查骸骨，选「踩踏」，取得追溯之泪。',
        [['下行梯子',948,11,21],['骸骨 · 追溯之泪',686,12,28]]],
      ['开启底层捷径','踩踏后场景切换。在原位置调查底层法阵，再次调查可回心之口。此后从心之口 (8, 11) 可直达底层；要回四座祭坛就从底层向北走。',
        [['底层法阵',95,12,28],['心之口捷径',997,8,11],['返回四座祭坛',95,12,0]]]
    ]
  },
  {
    id:'release',name:'毁弃圣人契约',icon:'ScrollText',prev:'revisit',
    intro:'最终分歧只检查交证时是否持有追溯之泪。要在一条路线看齐两个版本，在取得圣人契约之证之后、踩踏骸骨之前分档。',
    steps:[
      ['决定是否取泪','无泪线只需完成再访之心路线拿到圣人契约之证。有泪线还要走完四颗魔女之心、37 枚记忆和内心深处四段记忆，踩踏骸骨取得追溯之泪。',
        [826,736]],
      ['回魔女之家交证','找奥德嘉选「交付圣人契约的证明」→「毁弃」→「没错」。契约之证会被收走，两条路线都将结束游戏。选「不可能」或「算了」可以暂时退出。',
        [['奥德嘉',526,9,7]]]
    ],
    branches:[
      ['毁约 · 无泪','未持有追溯之泪，向奥德嘉交付圣人契约之证并确认毁弃。','终局'],
      ['毁约 · 有泪','已踩踏骸骨取得追溯之泪，再交证并确认毁弃，进入另一段终幕。','终局']
    ]
  },
  {
    id:'other',name:'其他中断事件',icon:'TriangleAlert',
    intro:'以下事件也会回到标题，不属于北门或契约主线的通关分支。',
    steps:[
      ['卡密拉的房间','与卡密拉交谈，选「杀了你」→「无所谓，我要杀了你」。战败会触发单独剧情并返回标题，获胜则继续游戏并得到灰烬之心。',[731]],
      ['尽头之海 · 旧版存档','仅限次元移动失败、被送至尽头之海的旧版存档状态。调查陌生的传送魔法阵并选「放弃一切」会返回标题。正常到达时这里是通往魔界塔的入口。',[['传送魔法阵',755,34,17]]]
    ]
  }
];

const storyIndex={all:{id:'all',name:'结局总览',icon:'BookOpen'},...Object.fromEntries(endingChapters.map(c=>[c.id,c]))};
const storyTags=new Map();
let storyId=null;

function prepareEndings(){
  const at=(m,x,y)=>(local[m]??=[]).filter(p=>p.x===x&&p.y===y);
  function tag(p,id){
    if(!storyTags.has(p))storyTags.set(p,new Set());
    storyTags.get(p).add(id);
  }
  // The generated links include switches read by unrelated dialogue pages.
  // Replace those prerequisites in both directions.
  function prerequisites(p,required){
    for(const id of p.unlock||[]){
      const q=points[id];
      q.affects=q.affects.filter(i=>i!==p.id);
      if(!q.affects.length)delete q.affects;
    }
    delete p.unlock;
    for(const q of required){
      (p.unlock??=[]).push(q.id);
      (q.affects??=[]).push(p.id);
    }
  }
  const north=at(518,15,5)[0],invite=at(953,31,17).find(p=>p.type==='switch');
  prerequisites(north,local[518].filter(p=>/^0:93[2-5]$/.test(p.requires)));
  prerequisites(invite,[]);
  prerequisites(byItem['0:734'][0],byItem['0:733']);
  for(const p of local[629].filter(p=>/^0:94[5-8]$/.test(p.requires)))prerequisites(p,at(628,11,7));
  for(const [m,x,y] of [[571,22,15],[642,33,14],[516,6,3],[520,12,6]]){
    const door=at(m,x,y).find(p=>p.type==='door');
    prerequisites(door,[]);
    door.hint='选择「钻过去」进入记忆，取得宝珠后入口消失。';
  }
  for(const [x,y,id] of [[21,11,829],[12,13,830],[17,17,831]]){
    const door=at(949,x,y).find(p=>p.type==='door');
    door.requires='0:'+id;
    door.hint=`带「${catalog[door.requires].name}」调查解封，再进屋。祭坛需要另外取得的「之心」。`;
  }
  const fires=[[953,30,4],[473,9,8],[694,7,5],[83,12,12]];
  fires.forEach(([m,x,y],i)=>{
    const memory=byItem['0:'+(838+i)][0];
    const p={id:points.length,type:'ending',m,x,y,name:'黑火 · '+memory.name,
      hint:`新生后调查这处黑火，再去内心深处拾取「${memory.name}」。在心之间的道路开启前也可以先调查。`};
    points.push(p);local[m].push(p);
    prerequisites(memory,[p]);
    memory.hint='先在外界触碰对应黑火。拾取记忆后放上祭坛，再选「窥视记忆宝珠」。';
  });
  const notes=[
    [518,15,5,'北门 · 阿尔弗雷德的心','放好四颗记忆宝珠。艾梅尔妲存活通往圣人；击败她但未展开新禁术通往消灭；展开后可选崩坏或新生。'],
    [628,11,7,'艾梅尔妲与新禁术','击败她后，放好四个真实与四颗记忆宝珠，带禁术的构筑图再来调查，选「展开新的禁术」。'],
    [645,11,7,'枯竭的阿尔弗雷德 · 圣人','艾梅尔妲存活。战胜阿尔弗雷德后调查北侧出口。'],
    [660,11,7,'枯竭的阿尔弗雷德 · 消灭','艾梅尔妲已死，未展开新禁术。战胜阿尔弗雷德后调查北侧出口。'],
    [659,11,7,'阿尔弗雷德 · 崩坏或新生','选「杀」并获胜走崩坏线；选「让灵魂合而为一」走新生线。之后调查北侧出口。'],
    [856,22,31,'王国摄政亚兹兰','新生后经放魔之塔来到这里。战败直接进入尾声，胜利后片尾可存档，选「转身离开」继续。'],
    [856,15,30,null,'战胜亚兹兰后自动触发。选「跳下自毁」结束游戏，选「转身离开」才可继续。'],
    [951,10,7,'魔女帝拉兹莉雅','先问「想关闭放魔之门」。直接举头骨会失败。想捕获她，先交证、确认献寿，到出现「接受介错」时才高举头骨。'],
    [526,57,7,'凯瑟琳','向拉兹莉雅打听关闭放魔之门后，选「关于王国防卫协会」取得魔女的魔法钥匙。'],
    [739,12,5,'魔女赛娜','战胜后取得赛娜的心脏。到院长室后的洞穴吹熄烛台取赛娜之心。'],
    [779,8,5,'边境魔女梅朵拉','战胜后取得梅朵拉的心脏。按下身后椅子上的开关，从左上隐藏门取梅朵拉之心。'],
    [827,21,22,'噬龙魔女莉亚德','战胜后取得莉亚德的心脏与食龙的钥匙。穿过南门，沿密道去 B10 的魔法阵。'],
    [980,21,22,'噬龙魔女莉亚德','战胜后取得莉亚德的心脏与食龙的钥匙。穿过南门，沿密道去 B10 的魔法阵。'],
    [992,17,14,'捕获后的拉兹莉雅','选「杀死拉兹莉雅」进入决战。战败触发狩猎失败，胜利后可存档再去回答亚拉姆。'],
    [986,17,26,'封印仪式的南门','取出模糊的头骨才会开门。门上的数字是其他密码锁的线索，不是这里的开门条件。'],
    [986,17,11,'封印仪式 · 应堕落者','先在箱子里放入半魔的头骨，向八座祭坛各献一枚异空间的碎片。输入「拉兹莉雅」并选「启动」，再调查箱子。'],
    [986,17,14,null,'放入半魔的头骨，放齐八枚碎片，在北侧石像输入「拉兹莉雅」并启动，再开箱取模糊的头骨。','0:949'],
    [993,12,6,'亚拉姆的问答','任一回答都可在片尾后选择「踏上无尽之路」，开启后续剧情。'],
    [953,31,17,'巴比伦的邀请','击败拉兹莉雅并选「踏上无尽之路」。若从未见过巴比伦，先完成初见对话，再交谈一次。受邀后从右侧房门进屋。'],
    [953,28,4,null,'在巴比伦的隐藏房间读完旧日记（古老的日志），得到追问之心。去找奥德嘉追问圣人契约。','0:733'],
    [526,9,7,null,'先读完巴比伦房间的旧日记取得追问之心。听完魔女帝战后的初次对话，再两次选择「询问关于圣人契约的事」，追问「没有契约书吗」。','0:734'],
    [526,9,7,'奥德嘉 · 毁弃圣人契约','持圣人契约之证选「交付圣人契约的证明」→「毁弃」→「没错」。交证时是否持有追溯之泪决定终幕。'],
    [473,11,12,'老旧的笔记','选「试着阅读」，读完自动启动开门机关，向北取圣人契约之证。'],
    [473,10,7,null,'读完老旧的笔记即可开门。交给奥德嘉前先决定是否去取追溯之泪。','0:826'],
    [951,12,7,'烛台','击败拉兹莉雅并选「踏上无尽之路」后，选择「吹熄」，从左门下楼找拉兹莉雅之心。'],
    [518,15,36,null,'四颗魔女之心分别放置并窥视完毕，获得内省之心。回牢狱之间触发开门剧情，从南端进入。'],
    [997,8,14,null,'首次前往内心深处：向南穿过心之道路，在心之间展示 37 枚记忆后走南侧通道。'],
    [997,8,7,null,'先穿过心之道路，在心之间 (16, 20) 调查法阵，才会开启这条捷径。'],
    [995,16,20,null,'初次调查开启心之口 (8, 7) 的捷径，再次调查返回。'],
    [995,16,32,null,'在 37 个不同的魔法阵展示对应记忆后，南侧出现通路。圣人的记忆在本室 (17, 21)。'],
    [948,11,21,null,'放置并窥视偏执狂、沉默男人、母亲、帝国四段记忆后出现梯子。取泪前通向骸骨，之后通向底层法阵。'],
    [686,12,28,null,'调查骸骨选「踩踏」。想看无泪结局，请在此之前另存。','0:736'],
    [95,12,28,null,'踩踏骸骨获得追溯之泪后，调查此处开启心之口 (8, 11) 的法阵。'],
    [997,8,11,null,'这是底层捷径。首次必须经心之间展示 37 枚记忆，再窥视深处四段记忆、下梯取得追溯之泪，最后调查底层 (12, 28) 的法阵。']
  ];
  for(const [m,x,y,name,hint,ref] of notes){
    const here=at(m,x,y);
    let p=here.find(p=>ref?p.ref===ref:name?['door','switch'].includes(p.type):p.type==='exit');
    if(!p){
      p={id:points.length,m,x,y,type:'ending'};
      points.push(p);local[m].push(p);
    }
    if(name)p.name=name;
    p.hint=hint;
  }
  const exit=(m,x,y)=>at(m,x,y).find(p=>p.type==='exit');
  const pedestal=at(986,17,11)[0],box=at(986,17,14).find(p=>p.type==='switch');
  const skull=at(986,17,14).find(p=>p.ref==='0:949');
  const shards=local[986].filter(p=>p.requires==='0:910');
  box.name='中央箱 · 放入半魔的头骨';
  box.requires='0:827';
  tag(box,'skull');
  for(const p of shards)prerequisites(p,[]);
  prerequisites(pedestal,[box,...shards]);
  prerequisites(skull,[pedestal]);
  prerequisites(at(986,17,26).find(p=>p.type==='ending'),[skull]);
  prerequisites(at(992,17,26)[0],[skull]);
  prerequisites(at(779,8,4)[0],[at(779,8,5).find(p=>p.type==='switch')]);
  prerequisites(exit(779,6,3),at(779,8,4));
  at(740,16,17)[0].requires='0:829';
  prerequisites(at(836,13,11)[0],[]);
  const witchAltars=points.filter(p=>p.type==='switch'&&/^0:83[3-6]$/.test(p.requires));
  prerequisites(exit(518,15,36),witchAltars);
  prerequisites(exit(997,8,7),[exit(995,16,20)]);
  prerequisites(exit(997,8,11),[exit(95,12,28)]);
  prerequisites(exit(95,12,28),byItem['0:736']);
  prerequisites(exit(948,11,21),local[948].filter(p=>p.type==='switch'));
  prerequisites(byItem['0:736'][0],[exit(948,11,21)]);
  prerequisites(byItem['0:826'][0],at(473,10,11));
  prerequisites(at(473,11,12)[0],at(111,6,13));
  prerequisites(at(526,9,7).find(p=>p.type==='ending'),byItem['0:826']);
  for(const p of points){
    if(p.ref==='0:735'){
      p.source='第四颗不同的魔女之心窥视完毕时获得';
      tag(p,'hearts');
    }
    if(p.type==='switch'&&/^0:83[3-6]$/.test(p.requires))p.hint+='再次调查并选「窥视记忆宝珠」，四颗都看过后才得到内省之心。';
    if(p.m===948&&p.type==='switch')p.hint+='再次调查并选「窥视记忆宝珠」，四段都看过后才出现梯子。';
    if((p.m===995&&p.requires)||/^0:9(5[1-9]|[67]\d|8[0-7])$/.test(p.ref))tag(p,'mind');
    if(/^0:93[2-5]$/.test(p.ref))tag(p,'gate');
    if(/^0:83[0-2]$/.test(p.ref)||p.ref==='0:829'||p.ref==='0:835')tag(p,'hearts');
    if(p.ref==='0:949')tag(p,'skull');
    if(p.m===986&&p.requires==='0:910')tag(p,'skull');
  }
  for(const c of endingChapters){
    c.links=c.steps.map(([, ,links])=>links.flatMap(link=>{
      if(typeof link==='number'){
        const sources=byItem['0:'+link];
        return sources.map(p=>[sources.length===1?p.name:link===910?maps[p.m].name:p.name+' · '+maps[p.m].name,p]);
      }
      const [label,m,x,y,ref]=link,here=at(m,x,y);
      const p=ref?here.find(p=>p.ref===ref):here.find(p=>p.name===label)||here.find(p=>p.type==='ending')||
        here.find(p=>p.type==='exit'&&p.hint)||here.find(p=>p.type==='switch')||
        here.find(p=>p.type!=='exit'&&p.type!=='passage')||here[0];
      return [[label,p]];
    }));
    for(const [,p] of c.links.flat())tag(p,c.id);
  }
}

function storyRow(c){
  return `<button class="row" data-ending="${c.id}">${icon(c.icon)}<strong>${esc(c.name)}</strong>${icon('ChevronRight')}</button>`;
}
function storyRelated(places){
  const ids=new Set(places.flatMap(p=>[...(storyTags.get(p)||[])]));
  return section('结局攻略',[...ids].map(id=>storyRow(storyIndex[id])).join(''));
}
function storyResults(q){
  const test=matches(q);
  const found=Object.values(storyIndex).filter(c=>test(normalize(['结局攻略',c.name,c.intro,...(c.steps||[]).flatMap(([title,text])=>[title,text]),
    ...(c.branches||[]).flat(),...(c.links||[]).flat().map(([label,p])=>label+p.name)].join(' '))));
  return section('结局攻略',found.map(storyRow).join(''));
}
function storyLink(label,p){
  return `<button data-story-point="${p.id}" title="${esc(loc(p))}">${p.ref?sprite(p.ref):icon('MapPin')}<span>${esc(label)}</span><small>#${roomKey(p.m,p.x,p.y)}</small></button>`;
}
function storyMemoryList(){
  const memories=local[995].filter(p=>p.requires);
  return `<section class="memory-list"><h2>记忆展示清单（${memories.length} 枚）</h2>
    <div class="memory-head"><span>获取地点</span><span>对应法阵</span></div>`+
    memories.map(p=>{
      const source=byItem[p.requires][0];
      return `<div class="memory-row">${storyLink(source.name,source)}${storyLink(`${p.x}, ${p.y}`,p)}</div>`;
    }).join('')+'</section>';
}
function storyBranches(c,overview=false){
  return (c.branches||[]).map(([name,text,kind])=>{
    const content=`<strong>${esc(name)}<small data-result="${kind}">${kind}</small></strong><span>${esc(text)}</span>`;
    return overview?`<button class="branch" data-ending="${c.id}">${content}${icon('ChevronRight')}</button>`:`<div class="branch">${content}</div>`;
  }).join('');
}
function storyOverview(){
  const path=ids=>ids.map(id=>`<button data-ending="${id}">${esc(storyIndex[id].name)}</button>`).join(icon('ArrowRight'));
  return `<h1>结局总览</h1>
    <p class="lead">「终局」会返回标题画面，「继续」可接着探索。下列路线包含关键剧情。</p>
    <h2>通往有泪结局</h2>
    <div class="story-path">${path(['gate','abyss','pact','skull','hunt'])}</div>
    <div class="story-path"><b>契约之证</b>${path(['revisit'])}</div>
    <div class="story-path"><b>追溯之泪</b>${path(['hearts','mind','depths'])}</div>
    <div class="story-path"><b>最后交证</b>${path(['release'])}</div>`+
    endingChapters.filter(c=>c.branches).map(c=>`<h2><button data-ending="${c.id}">${icon(c.icon)}${esc(c.name)}${icon('ChevronRight')}</button></h2>`+storyBranches(c,true)).join('')+
    `<h2>其他中断事件</h2>`+storyRow(storyIndex.other);
}
function storyChapter(c){
  const next=endingChapters.filter(x=>x.prev===c.id);
  if(c.id==='depths')next.push(storyIndex.release);
  if(c.id==='revisit')next.unshift(storyIndex.hearts);
  const before=c.prev?[storyIndex[c.prev]]:[];
  if(c.id==='release')before.push({...storyIndex.depths,name:'有泪线另需 · 内心深处与追溯之泪'});
  if(c.id==='depths')before.push(storyIndex.revisit);
  return `<button class="story-back" data-ending="all">${icon('ChevronLeft')}结局总览</button>
    <h1>${esc(c.name)}</h1><p class="lead">${esc(c.intro)}</p>`+
    (before.length?`<div class="story-path"><b>前置路线</b>${before.map(x=>`<button data-ending="${x.id}">${esc(x.name)}</button>`).join('')}</div>`:'')+
    (c.branches?'<h2>分支条件</h2>'+storyBranches(c):'')+
    `<h2>达成步骤</h2><ol class="story-steps">`+c.steps.map(([title,text],i)=>`<li><h3>${esc(title)}</h3><p>${esc(text)}</p>
      <div class="story-links">${c.links[i].map(([label,p])=>storyLink(label,p)).join('')}</div></li>`).join('')+'</ol>'+
    (c.id==='mind'?storyMemoryList():'')+
    (next.length?'<h2>后续路线</h2>'+next.map(storyRow).join(''):'');
}
function openEnding(id,scroll=0){
  const c=storyIndex[id];
  navigate(id==='all'?'endings':'endings-'+id);
  map=region=activePart=null;
  present(id);
  document.title=c.name+' · Fanastasis 结局攻略';
  $('#chapters').innerHTML=Object.values(storyIndex).map(storyRow).join('');
  $(`#chapters [data-ending="${id}"]`).setAttribute('aria-current','page');
  const select=$('.story-nav select');
  if(!select.length)for(const x of Object.values(storyIndex))select.add(new Option(x.name,x.id));
  select.value=id;
  $('#story-page').innerHTML=id==='all'?storyOverview():storyChapter(c);
  $('#story-scroll').scrollTop=scroll;
}
