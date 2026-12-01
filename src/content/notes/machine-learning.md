---
title: "机器学习"
summary: "感觉自己的机器学习基础还很薄弱，要从头学一下"
date: 2026-05-17
tags: ["机器学习", "深度学习"]
cover: "cover.png"
imageRoot: "/images/notes/machine-learning"
---
## 用于机器学习的NVIDIA架构

### 模块
nvidia-smi：System Management Interface 英伟达系统管理接口。主要是英伟达驱动的命令行工具。

CUDA：Compute Unified Device Architecture 统一计算设备架构。让程序用英伟达GPU做计算的工具和接口。

PyTorch：深度学习框架，核心对象是 Tensor。相比 NumPy，PyTorch 的 Tensor 可以放到 GPU 上计算，也支持自动求导。需要手动把模型和数据移动到 CUDA 设备上，相关计算才会在 GPU 上执行。

### CUDA常用库
nvcc：nvidia CUDA compiler，CUDA编译驱动。主要用于写CUDA的C/C++代码，用Pytorch接触不到

cuBLAS：CUDA Basic Linear Algebra Subprograms。基础线性代数库，用于计算矩阵乘法。

cuDNN：CUDA Deep Neural Network library，给深度神经网络准备的高性能算子库。包含卷积，池化等。 

### Python常用库
numpy: python中做科学计算的基础库。核心对象是ndarray，即多维数组。

torch: PyTorch是深度学习框架，核心对象是Tensor，相比于numpy多了可以放到GPU上算，可以自动求导等等。

## 通用深度学习流程

### 引入

以函数：

$$
\hat{y}=wx^2+b
$$

为例。其中，$w$ 是权重，$b$ 是偏置，$\hat{y}$ 是模型预测值。

设有一组训练数据：$x=1,\ y=2$。

目标是通过训练找到合适的 $w$ 和 $b$，使得预测值 $\hat{y}$ 接近真实值 $y$。

设初始值为：$w=0,\ b=0$。

第一轮前向传播：$\hat{y}=0\times1^2+0=0$。

定义平方误差损失函数：

$$
L=(\hat{y}-y)^2
$$

代入 $\hat{y}=wx^2+b$，得到：

$$
L=(wx^2+b-y)^2
$$

代入当前数值：$L=(0-2)^2=4$。

对 $w$ 求偏导：

$$
\frac{\partial L}{\partial w}=2(wx^2+b-y)x^2
$$

代入 $x=1,\ y=2,\ w=0,\ b=0$：$\frac{\partial L}{\partial w}=2(0+0-2)\times1^2=-4$。

对 $b$ 求偏导：

$$
\frac{\partial L}{\partial b}=2(wx^2+b-y)
$$

代入当前数值：$\frac{\partial L}{\partial b}=2(0+0-2)=-4$。

设学习率：$lr=0.1$。

梯度下降更新公式为：

$$
\theta=\theta_{\text{old}}-lr\frac{\partial L}{\partial \theta}
$$

所以：$w=0-0.1\times(-4)=0.4$，$b=0-0.1\times(-4)=0.4$。

以后训练依此类推：前向传播、计算 Loss、反向传播求梯度、更新参数。

### 标准流程

```python
optimizer.zero_grad()          # 0. 清空旧梯度

output = net(input)            # 1. 前向传播

loss = criterion(output, target)  # 2. 计算 Loss

loss.backward()                # 3. 反向传播，计算梯度

optimizer.step()               # 4. 更新参数

```

### 简易卷积神经网络

conv: 卷积，三个参数是输入通道, 输出通道，卷积核大小
fc：全连接层，通常接收二维张量，形状是`[batch_size, feature_dim]`。需要手动设置输入特征数和输出特征数

全流程走一遍：
随机出一张图片，1个通道，32×32大小，随机出一个0-9的数作为目标值
输入图片的shape为`[1,1,32,32]`，格式为`[batch,channel,height,width]`

把每个参数的梯度归零

conv1输入是1通道，变成6个通道，卷积核5\*5大小，参数量是`6×5×5+6`，shape是`1×6×28×28`
做一次relu
做一次池化，shape是`1×6×14×14`
conv2输入是6通道，变成16个通道，卷积核5\*5大小，参数量是`6×16×5×5+6`，shape是`1×16×10×10`
做一次relu
做一次池化，shape是`1×16×5×5`
扁平化，保留图片个数(为1)，把shape捏成`[1,16×5×5]`的张量
全连接层fc1，shape变为`[1,120]`
全连接层fc2，shape变为`[1,84]`
全连接层fc3，shape变为`[1,10]`

求解loss
反向求偏导
更新参数

```python
class Net(nn.Module):
    def __init__(self):
        super().__init__()

        self.conv1 = nn.Conv2d(1, 6, 5)
        self.conv2 = nn.Conv2d(6, 16, 5)

        self.fc1 = nn.Linear(16 * 5 * 5, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, 10)

    def forward(self, x):
        x = F.relu(self.conv1(x))
        x = F.max_pool2d(x, 2)

        x = F.relu(self.conv2(x))
        x = F.max_pool2d(x, 2)

        x = torch.flatten(x, 1)

        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        x = self.fc3(x)

        return x

net = Net()

input = torch.randn(1, 1, 32, 32)
target = torch.randn(1, 10)

criterion = nn.MSELoss()
optimizer = optim.SGD(net.parameters(), lr=0.01)

optimizer.zero_grad()

output = net(input)
loss = criterion(output, target)

loss.backward()

optimizer.step()
```


### 额外补充

残差函数：让某层网络的输入值不变或者学一点变化量直接输出，所以残差连接让网络更容易保留原信息。

$$
y = x + F(x)
$$

批量归一化：为了避免不同batch造成的输出特征差距过大，训练的时候，对一个batch内某一层计算均值和方差，用公式将一层的数据尽量服从均值为0，方差为1的分布。测试时候用训练好的均值和方差算。

$$
\hat{x}_i = \frac{x_i-\mu_B}{\sqrt{\sigma_B^2+\epsilon}}
$$

也可以做变换和平移：

$$
y_i = \gamma \hat{x}_i + \beta
$$

dropout：训练的时候让输入的特征值随机变为0，让模型避免过度依赖一些特征。测试时候关闭。

## 常见神经网络优化方法

2026-10-17更新。






## Transformer

### attention is all you need

参考文献：Attention Is All You Need（Google Brain、Google Research、多伦多大学  2017年发表）

![](attentionisallyouneed.jpg)

问题：传统的RNN对于序列类工作只能串行输出，而且无法有效利用GPU。Transformer在训练阶段摒弃了RNN，在神经网络中考虑了每个词和其他词的编码位置，实现可以同时读入整个序列，用GPU并行计算预测下个token是什么，并串行输出处理结果。注意，训练时候的解码器也是并行计算，推理时候的解码器仍然是自回归一个token一个token生成

以 `I love machine learning` ，每个词看成一个token举例子。

**编码器**：

输入是词嵌入，如果每个词嵌入用512维向量表示，那么输入向量shape就是[4, 512]

为每个token按照奇偶性编写正弦余弦位置编码，这样每一个token的位置编码都不一样，然后把词嵌入和编码位置直接按位相加。

$$
PE_{(pos,2i)}=sin(\frac{pos}{10000^{2i/d_{model}}})
$$

$$
PE_{(pos,2i+1)}=cos(\frac{pos}{10000^{2i/d_{model}}})
$$

在多头注意力中，我们先弄清楚缩放点积注意力公式。公式输入Q K V三个变量，分别代表当前token发出的查询，每个token被匹配的索引，以及每个token被关注后真正提供的信息内容。我们假设$d_k = d_v = 64$。

在上面的句子中，每个token的都有三个64维向量，分别是$q_i$、$k_i$、$v_i$，以`machine`为例，那么对应的向量是$q_3$、$k_3$、$v_3$。假设现在$q_3$发起查询，那么会乘所有token的k值，即$q_3 · k_1$、$q_3 · k_2$、$q_3 · k_3$、$q_3 · k_4$，经过softmax归一化计算得到权重$a_{31}$、$a_{32}$、$a_{33}$、$a_{34}$，再和对应token的值加权求和得到中间变量分数向量，一个$o_i$的shape是[1, 64]，四个中间变量分数向量$O$的shape就是[4, 64]：

$$
o_i = \sum_{j = 1}^{n} \alpha_{ij} v_j,\qquad \text{where}\qquad \alpha_{ij} = softmax (\frac{q_i k_j^T}{\sqrt{d_{k}}})
$$

这个公式的意思是通过要查询的信息和各个token的索引去匹配，匹配的过程在数学公式中表现为相乘和计算归一化权重，再乘以value矩阵。

$$
Attention(Q,K,V)=softmax(\frac{QK^{T}}{\sqrt{d_{k}}})V
$$

从上面的公式知道每个token都会有自己的$q_i$、$k_i$、$v_i$，是由三个可学习的[512, 64]权重矩阵经过把token向量线性降维变换得到的：$q_i = x_i · W^Q $、$k_i = x_i · W^K$、$v_i = x_i · W^V$，所有token拼接后，K Q V的shape就是[4, 64]。论文中设置有八个不同的head，对应的匹配侧重点不同，每个head的权重矩阵都不同，$head_i$的shape是[4, 64]。

$$
head_{i}=Attention(QW_{i}^{Q},KW_{i}^{K},VW_{i}^{V})
$$

回到多头注意力公式，是把八个head直接横向拼接到一起，并再用一个shape为[512,512]的权重矩阵$W^O$乘一下，得到输出。

$$
MultiHead(Q,K,V)=Concat(head_{1},...,head_{h})W^{O}
$$

再用一层残差网络和归一化，前馈神经网络升维再降维，然后再一层残差网络和归一化：

$$
FFN(x)=max(0,xW_{1}+b_{1})W_{2}+b_{2}
$$

上述步骤重复六次

**解码器**:

假设目标输出句子是`我 喜欢 机器 学习`，四个token

每次右移输入，即

```
看到 <BOS>              → 预测 我
看到 <BOS> 我           → 预测 喜欢
看到 <BOS> 我 喜欢      → 预测 机器
看到 <BOS> 我 喜欢 机器 → 预测 学习
```

因为语言生成本质是一个“下一个词预测”问题，即：

$$
P(y_1, y_2, y_3, y_4) = P(y_1)P(y_2|y_1)P(y_3|y_1, y_2)P(y_4|y_1, y_2, y_3) \qquad P(y_i) = P(y_i | y_{<i}, X)
$$

训练时，在掩码多头注意力中，为了防止ai作弊看到后面正确的输出，把后面token对应的概率变为0。

在第二个多头注意力中，K和V来自编码器，Q来自解码器。

上述步骤重复六次

假设词表大小为37000，最后的残差和归一化层输出的shape是[4, 512]，linear线性层变换到词表后，shape是[4, 37000]，再由激活函数算出归一化概率。



### BERT

参考文献：BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding（Google AI Language  2018年发表）

基于transformer的编码器，做了双向表示预训练，在特定NLP任务表现良好。

预训练：用大量的语料库学习通用语言知识。预训练做了两个自监督任务：Masked Language Model 掩盖语言模型和Next Sentence Prediction 下一句预测。

在MLM中，我们遮住句子的一个token，让MLM根据上下文猜这个是什么东西。论文中用输入序列15%的词 token作为预测目标。在15%被选中的token，有80%的token直接变为[Mask]，10%的token不变，10%的token是随机的。

在NSP中，训练模型句子B是不是句子A的下一句。

输入格式是[CLS] sentence A [SEP] sentece B [SEP]，在预训练样本中，有50%是真的，有50%是假的。

输出是[CLS]，用它做二分类判断是不是真的。

微调：根据预训练的参数，以及特定任务的有标注的训练集，在预训练模型的基础上加上简单的输出层训练特定的任务，同时训练BERT主题参数和微调参数。

![](BERT.jpg)

上图中，最终输入向量等于token嵌入＋属于哪个句子的嵌入＋位置嵌入

$$
E_{input} = E_{token} +  E_{segment} + E_{position}
$$

把训练拆成预训练和微调的好处是：预训练阶段可以利用海量无标注文本学习通用语言表示，微调阶段只需要较少的有标注任务数据。防止只训练特定任务（如情感分类）过拟合，而且减少为每个任务从零设计复杂模型的需求。

### GPT

参考文献：Improving Language Understanding by Generative Pre-Training（OpenAI  2018年发表）

基于Transformer的解码器，仍然采用预训练+微调的方法。

无监督预训练：同样是采用无标签训练，主要是根据前文预测下一个词。论文目标是让下一个词的出现概率尽可能地大，公式如下，其中i是当前词的位置，$u_i$是当前词，条件是这个词左边已经出现的词：

$$
L(U) = \sum_{i} \log p(u_i | u_{i - k}, ..., u_{i - 1}; Θ)
$$

解码器，首先是输入整句话token和位置编码。假设这句话有4个token，$h$一般是4维token id序列，$W_e$是token嵌入矩阵，$W_p$是位置嵌入矩阵，假设隐藏维度是768, $h_0$的shape是[4, 768]

$$
h_0 = UW_e + W_p
$$

然后经过多层如图所示的块，并行训练时也需要用多头掩码注意机制：

$$
h_l = transformer_block(h_{l - 1})
$$

再输出下一个token的频率，$h_m W_e^T$的shape是[4, 40000]，softmax后每个位置都输出一个词表大小的概率分布。

注意这里的token嵌入矩阵和一开始的嵌入矩阵是转置关系：

$$
P(u) = softmax(h_m W_e^T)
$$

![](GPT.jpg)

同样的，拿着预训练好的参数，取最后一层位置的隐藏状态，在特定任务微调中，加上线性层和softmax一起再给特定任务训练参数，而不是直接输出某一个词出现的概率。其中，$h^m_l$是第l层最后的一个位置的hidden state，$W_y$是新加的任务分类参数，$y$是任务标签，$m$是序列长度.例如我要做分类任务，有三个类别，那么$W_y$的shape是[768, 3]

$$
P(y | x^1, ..., x^m) = softmax(h^m_l W_y)
$$

### GPT-2

参考文献：Language Models are Unsupervised Multitask Learners（OpenAI  2019年发表）

论文核心仍然是给定前面的 token，预测下一个 token。论文没有设计复杂的多任务框架，也没有给每个任务加专门 head，而是把任务、输入、输出都看成一串文本。论文用大规模数据训练一个自回归语言模型，把各种任务统一为序列建模问题。

这些任务本身也变成语言序列的一部分，而没有经过任务微调。

GPT-2也做了zero-shot和few-shot。

### T5

参考文献：Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer（Google Research  2019年发表）

论文为了做text 2 text的任务，回归到了原始的Transformer模型，同样的也是通用任务模型。encoder 输入: 任务前缀 + 原始输入；decoder 再输出文本。

论文预训练是这么做的：无监督训练，输入残缺文本，输出被删掉的部分。残缺部分占数据集的15%

微调：把任务提示词和输入文本捏成一个 encoder 输入。

### RoBERTa

参考文献：RoBERTa: A Robustly Optimized BERT Pretraining Approach（Facebook AI、华盛顿大学  2019年发表）

这篇论文很有意思，在BERT之后，新方法如雨后春笋般冒了出来，都声称自己比BERT强。论文作者只拿着BERT的原始结构，做一些消融和参数调整，看看到底是BERT本身不行还是有很多的改进空间。

最后发现：
BERT 原版训练得不够充分。把训练配方改好后，BERT-style MLM 可以追上甚至超过很多后来的方法。它告诉我们，论文创新不一定总是来自“换一个模型结构”，有时候来自：数据更多、训练更充分、batch 更大、训练目标删掉无用部分、输入格式更合理、tokenizer 更鲁棒、做足**消融实验**。

### Transformer-XL

参考文献：Transformer-XL: Attentive Language Models Beyond a Fixed-Length Context（卡内基梅隆大学、Google Brain  2019年发表）

相比于传统Transformer，主要改进了两点：
1. Transformer是不看这个seg以外的信息。但是XL是把前面的seg也作为本次数据的输入，而且前一段的嵌入不会参与反向梯度传播。

上一段 hidden states 缓存下来
当前段 tokens + 上一段 hidden states -> Transformer -> 当前段 hidden states

论文是这样做的：设每个segment输入进网络后，在网络经过n-1层后的嵌入作为下一个segment在网络n层的上文输入嵌入，有点像流水线。然后把上文嵌入和目前的嵌入当成第n层的key和value。

![](Transformer-XL.jpg)

segment随着在神经网络中逐层传递，其语义变得越来越抽象，所以其实每一层的输出嵌入都有自己的作用和价值，这种价值不是随着逐层传递而递增的，而是不同种类的价值。这就是不拿每个segment最终网络输出作为下文嵌入的一个原因。此外，每一层的网络都需要上一层网络得到的上文嵌入信息，所以这个不是一锤子买卖，一个segment只能产出一个上文嵌入，而是每一级的嵌入都有用。

对于上文的嵌入，loss不对其做反向梯度传递计算，即只会更新这个segment的上文嵌入和本文嵌入的参数矩阵，而不是顺着流水线往前找在计算上文嵌入自己的参数矩阵。

2. 相对位置编码。是接着第一点说的，第一点的上文嵌入和现在的输入嵌入的位置编码会撞车，所以XL用绝对编码做的。

论文的注意力公式是这样的，其中$q_i^T$是i查询向量，$k_j$是j的键向量，$W_{k,R}$是相对位置参数矩阵，$R_{i-j}$是相对位置的按照相对值的一种编码。$u^T$是一种全局可学习的向量，和j的键乘代表着这个token本身是不是值得被关注；$v^T$是一种全局可学习的向量，这个乘积代表着这个相对距离本身重不重要。$u$和$v$都是层内的偏置。


$$
\begin{aligned}
A_{i,j}^{rel}
&= q_i^T k_j\\
&+ q_i^T W_{k,R} R_{i-j}\\
&+ u^T k_j\\
&+ v^T W_{k,R} R_{i-j}
\end{aligned}
$$

### long-Transformer

参考文献：Longformer: The Long-Document Transformer（艾伦人工智能研究所、华盛顿大学  2020年发表）

论文核心是用局部窗口注意力保留大部分上下文建模能力，用少量全局注意力token负责全篇信息汇总。相比于全连接自注意力，能显著节省长序列下的计算量和显存。

![](Longformer.jpg)

横轴和纵轴都是同一个输入序列中的 token 位置。第 i 行第 j 列表示第 i 个 token 是否允许 注意到 第 j 个 token。a 是传统 Transformer，b 是围绕着当前token的局部注意力窗口，c 是围绕着当前token的膨胀注意力窗口，d 是带有少量全局注意力的局部注意力窗口。前两行全绿表示前两个 global tokens 可以注意到全文；前两列全绿表示全文所有 token 都可以注意到这两个 global tokens。

global token 不是模型自动随便选的，而是任务指定的，比如分类任务用 [CLS]，QA 任务用 question tokens。

局部窗口负责建模局部上下文，全局 token 负责跨全文的信息汇总和中转。

dilated sliding window 不是更大的连续窗口，而是“跳着看”，用差不多的连接数扩大感受野。

### Big Bird

参考文献：Big Bird: Transformers for Longer Sequences（Google Research  2020年发表）

BigBird和longFormer很像，但是只是加了一个随机注意力机制：在局部窗口和 global token 之外，再加入随机远程边，把 attention 图做成具有小世界性质的稀疏图，从而既线性复杂度，又尽量保留 full attention 的表达能力。

### DeBERTa

参考文献：DeBERTa: Decoding-enhanced BERT with Disentangled Attention（Microsoft Dynamics 365 AI / Microsoft Research，ICLR 2021）

这篇文章也很有参考价值，这篇文章在BERT基础上，主要改了两个点：

1. 这篇文章相比于传统的点积注意力公式，提出了相对位置query和key

传统注意力公式如下，这里的$H$是输入序列的嵌入，shape是[N, d]。$W$是权重矩阵，shape是[d, d]。其中，$N$是输入的token数，$d$是隐藏维度。

$$
\begin{gathered}
Q = HW_q,~K = HW_k,~V = HW_v \\
A = \frac{QK^{\top}}{\sqrt{d}} \\
H_o = \text{softmax}(A)V
\end{gathered}
$$

即，第i个token对于第j个token的注意力分数是：

$$
A_{i, j} = Q_i K_j^{\top}
$$

论文提出，BERT过早地把位置信息捏进了内容里，导致encoder分不清，所以本文把内容和位置信息拆开来建模。设第i个token对第j个token的内容和位置关系如下：

$$
\{H_i, P_{i | j}\}
$$

对两两做笛卡尔积，可得token i和j的四组注意力：内容×内容、内容×相对位置、相对位置×内容、相对位置×相对位置。论文指出相对位置×相对位置没啥用，所以只保留了前三个注意力子项。

$$
\begin{aligned}
A_{i, j} 
&= \{H_i, P_{i | j}\}×\{H_j, P_{j | i}\}
&= Q_{H_i} K_{H_j}^{\top} +  Q_{H_i} K_{P_{j | i}}^{\top} + Q_{P_{i | j}} K_{H_j}^{\top}
\end{aligned}
$$

但是现在有个问题，存两个token之间的相对位置也需要N×N大小的矩阵，每个位置的隐藏关系d维，那么有关于位置的参数矩阵大小则是$O(N^2d)$。所以论文也是用三段式截断映射，这样可以把任意相对距离压缩到0到2k-1这2k个桶里，当token相隔距离过长时，则设为定值，只有在一定范围内的token才有单独的相对位置。论文设置的k=512。

$$
\delta(i,j) = \begin{cases} 0, 
& i - j \le -k \\ 2k - 1, 
& i - j \ge k \\ i - j + k, 
& \text{otherwise} \end{cases}
$$

投影公式组如下，其中$P$是相对位置嵌入表，shape是[2k, d]。
$$
\begin{aligned}
Q^c &= HW_{q,c} \\
K^c &= HW_{k,c} \\
V^c &= HW_{v,c} \\
Q^r &= PW_{q,r} \\
K^r &= PW_{k,r}
\end{aligned}
$$

在此之上，注意力公式可以进一步精确化。其中，$Q_i^c {K_{\delta(i,j)}^r}^{\top}$是第i个token的内容是否偏好j这个位置，而$K_j^c {Q_{\delta(j,i)}^r}^{\top}$是从位置i出发，是否偏好j上的token。

$$
\tilde{A}_{i,j} = \underbrace{Q_i^c {K_j^c}^T}_{\text{content-to-content}} + \underbrace{Q_i^c {K_{\delta(i,j)}^r}^T}_{\text{content-to-position}} + \underbrace{K_j^c {Q_{\delta(j,i)}^r}^T}_{\text{position-to-content}}
$$

最终输出是：

$$
H_o = \text{softmax} \left( \frac{\tilde{A}}{\sqrt{3d}} \right) V^c
$$

2. 论文提出了Enhanced Mask Decoder，EMD。论文提到了光有相对位置不行，也得有绝对位置。为此，论文并没有在Transformer主体层中引入token绝对位置，而是在只有两层的小decoder中引入了绝对位置。

### UT

参考文献：UNIVERSAL TRANSFORMERS（谷歌、DeepMind ICLR 2019）

本文提出了一种类Transformer的架构，传统Transformer是每一层的参数矩阵不同，而UT的每一层参数矩阵相同，而且支持不同token算不同步数的操作，对于算法类任务非常友好。

但是有几个问题：第一个是UT只是减少参数量但是没有减少计算量，导致不如Transformer原版架构灵活而且也不节省时间；第二个是GPU喜欢固定大小的矩阵、batch size等等，不同步数太吃设计了。后来的大家选择了更加简单粗暴的大模型、长上下文、稀疏注意力、微调等，UT就这样退出了主流模型之列。

### ViT

参考文献：AN IMAGE IS WORTH 16X16 WORDS: TRANSFORMERS FOR IMAGE RECOGNITION AT SCALE（谷歌 ICLR 2021）

这篇文章是把Transformer从NLP迁移到图像这里。做法很简单，首先是将图片以P×P像素为单位分为N块，那么每个带通道数量C的图片切片x可以表示为一个$P^2C$的特征矩阵。我们把这个特征矩阵用一个shape是[$P^2C$, h]权重矩阵E，转换为一个嵌入向量。然后再补上shape为[$N+1$, h]的位置特征$E_{pos}$和任务$x_class$。输入公式如下：

$$
z_0 = [x_{class};x_p^1E;x_p^1E;...;x_p^NE] + E_{pos}
$$

![](ViT.jpg)

论文只用了Encoder，L是Transformer层数，MSA是多头自注意力，LN是layerNorm，MLP是两层全连接网络，每一层结构如下。

$$
\begin{aligned}
z_\ell' &= \text{MSA}(\text{LN}(z_{\ell-1})) + z_{\ell-1} \\
z_\ell &= \text{MLP}(\text{LN}(z_\ell')) + z_\ell'
\end{aligned}
$$

论文最后一层是给$z_L$接了个LN，然后接个分类头。用的交叉熵。当数据集很多的时候，用Transformer可以大力出奇迹；当数据集少的时候，CNN更强。

### Perceiver IO

参考文献：PERCEIVER IO: A GENERAL ARCHITECTURE FOR STRUCTURED INPUTS & OUTPUTS（Google DeepMind ICLR 2022）

![](PerceiverIO.jpg)

这篇论文核心思想如图所示，非常简单。作者认为传统Transformer是全注意力公式，当输入变大时时空复杂度会平方级增长。例如输入的是图片、音频等就不适用了。为此，本文设计了一个通用的可以减小时空复杂度的Transformer架构，大体分为三段：输入encoder、中间主要的process和输出decoder。给输入和输出各一个latent矩阵，这样在中间主要的process中和decoder的复杂度受限。

### Differential Transformer

参考文献：DIFFERENTIAL TRANSFORMER (微软 清华 ICLR 2025)

研究人员发现，传统Transformer结构对于选定的内容注意力可能会被无关上下文干扰。本文提出了差分Transformer，让注意力能更加集中到正确的目标上。

![](diffAttention.png)

**单头注意力**

在单头注意力中，假设普通头的隐藏维度是d，这里则变成了2d。我们设一个变量$\lambda$，单头的权重矩阵维度和注意力公式如下：

$$
[K1;K2] = XW^K \quad
[Q1;Q2] = XW^Q \quad
V = XW^V \\

A_1 = \text{softmax}(\frac{Q_1 K_1^{\top}}{\sqrt{d}}) \quad
A_2 = \text{softmax}(\frac{Q_2 K_2^{\top}}{\sqrt{d}}) 

$$

把一个头的注意力拆成了两个独立的运算，然后做减法。

$$
H = (A_1 - \lambda A_2) V
$$

$\lambda$ 由一个初始标量和可更新的四个向量内积后再计算得到，本身是一个标量。

$$
\lambda = e^{u_1^{\top} v_1} + e^{u_2^{\top} v_2} + \lambda_{\text{init}}
$$

**多头注意力**

由于不同头的输出向量不同，可能范围浮动很大，所以是先在同一个头内做归一化，这样有意义一些。然后再拼接。

$$
\widetilde {H_i} = (1 - \lambda_{\text{init}}) \text{RMSNorm} (H_i) \\
Y = \text{Concat}(\widetilde {H_i}, ..., \widetilde {H_h})W^O
$$

### Axial Attention

参考文献：Axial Attention in Multidimensional Transformers (Google Brain, 2019, ICLR)

这篇论文思路很简单，起源于对图片的做全像素注意力时间成本太高。如何能让每个像素既能感知全图，又能降低时间复杂度？

于是作者提出，先只做横轴，再做纵轴的注意力。比如一张$H×W$的图像，全图做注意力需要$H^2W^2$的注意力，当横纵轴分别做注意力的时候，只需要$H×W^2 + H^2 × W$的注意力。

### Triangle attention

参考文献： AlphaFold2: Highly accurate protein structure prediction with AlphaFold(Nature 2021, DeepMind)

先只介绍这篇论文中的三角注意力，在传统注意力中，只有两个元素互相交互。但是，第三个元素会对这两个元素产生影响，可以采用三角注意力的方法。设ABC三个节点有三条边，注意力核心公式为：

$$
o_{ABC} = \frac{q_{AB}k_{AC}^{\top}}{\sqrt{d_h}} + b(P_{BC})
$$

## 图基础文献

### MPNN

参考文献：Neural Message Passing for Quantum Chemistry（Google Brain、Google、Google DeepMind  2017年发表）

Message Passing Neural Network，消息传递神经网络，基本上有关于图的算法都围绕着这三个流程与公式：

1. 邻居给节点发消息

$$
m_u^{t+1} = \sum_{v \in \mathcal{N}(u)} M_t(v^t, u^t, e_{uv}^t)
$$

2. 当前节点通过邻居发的消息更新自己

$$
h_{u}^{t + 1} = U_{t} (h_u^t, m_u^{t+1})
$$

3. 整张图做个输出，做Readout

$$
\hat{y} = R(\{h^T_u | u \in G\})
$$

### GCN

参考文献：Semi-Supervised Classification with Graph Convolutional Networks（阿姆斯特丹大学、CIFAR  2017年发表）

**问题**：传统的图节点预测网络，认为相邻节点的属性必然是接近的，并以此为目标设计Loss函数。在函数中，$\mathcal{L}_0$ 是有标签节点的Loss，$\mathcal{L}_{reg}$是图平滑正则项，用来约束相邻节点的模型输出尽量平滑。

在公式中，$\mathcal{L}_{reg}$的含义是，如果两个节点$X_i$和$X_j$在图上邻接，那么认为他们的特征函数的输出$f(\cdot)$也一定近似，$A_{ij}$是邻接矩阵的i行j列的值，所以Loss公式设计就是想让两个邻接节点的特征函数差值也尽可能地小。

$$
\mathcal{L}=\mathcal{L}_0 + \lambda \mathcal{L_{reg}},\quad \text{with}~ \mathcal{L}_{reg} = \sum_{i,j} A_{ij} || f(X_i) - f(X_j) ||^2 = f(X)^{\top} \Delta f(X)
$$

我们给公式在数学上简化。我们设$A$为邻接矩阵，$I$为单位矩阵，$D$为度数矩阵（对角线是对应节点的度，其余非对角线值为0）。有$L = D - A$为拉普拉斯矩阵。我们假设$h = f(X)$，h是向量，$h_i$是标量，可推导：

$$
\begin{aligned}
\frac{1}{2}
\sum_{i,j}A_{ij}(h_i-h_j)^2
&=
\frac{1}{2}
\sum_{i,j}A_{ij}
\left(h_i^2-2h_i h_j+h_j^2\right) \\
&=
\frac{1}{2}
\sum_{i,j}A_{ij}h_i^2
-
\sum_{i,j}A_{ij}h_i h_j
+
\frac{1}{2}
\sum_{i,j}A_{ij}h_j^2.
\end{aligned}
$$

由于无向图的邻接矩阵满足：

$$
A_{ij}=A_{ji}
$$

并且：

$$
D_{ii}=\sum_j A_{ij}
$$

所以：

$$
\begin{aligned}
\frac{1}{2}
\sum_{i,j}A_{ij}(h_i-h_j)^2
&=
\sum_iD_{ii}h_i^2
-
\sum_{i,j}A_{ij}h_i h_j \\
&=
h^\top D h-h^\top A h \\
&=
h^\top(D-A)h \\
&=
h^\top Lh.
\end{aligned}
$$

很明显，图的相邻节点的特征不一定接近，这种学习方式面对一些图的时候不一定对。

**方法**：为此，本文提出了一种半监督式的图卷积网络，把图结构$\hat{A}$写进模型，而不是把图结构放到loss里。文章提出了前向神经网络公式，其中$l$是层数，每多一层网络就能读到更多一层的跳数，$H$是某层隐藏输出，$\sigma$是激活函数，$W$是参数矩阵，$\tilde{D}$和$\tilde{A}$是回环度数矩阵和回环邻接矩阵，回环度数矩阵用于给回环邻接矩阵做归一化。图的邻接矩阵的$k$次方中的每一项代表对应的两个节点距离为$k$的路径格式有多少，因此$\hat{A}$和$H$中包含路径信息。

$$
H^{(l + 1)} = \sigma (\tilde{D}^{-\frac{1}{2}}\tilde{A}\tilde{D}^{-\frac{1}{2}}H^{(l)}W^{(l)})
$$

在本文中，当一个节点邻居很多时，$\tilde{A}$对应的值会变得很大，那么对于节点邻居很少的值会极其不公平。因此文中采用了对称归一化的方法，在回环邻接矩阵基础上，$A_{ij}$除以自己节点的度数和连接节点的度数，即$\hat{A}=\tilde{D}^{-\frac{1}{2}}\tilde{A}\tilde{D}^{-\frac{1}{2}}$。这样做的好处是，比如一个节点连了很多节点，把信息传给另一个节点时，这条信息的重要程度就没有那么大；而一个节点只连了另一个节点，那么这条信息就很重要了：

$$
\hat{A}_{ij} = \frac{\tilde{A}_{ij}}{\sqrt{\tilde{d}_i \tilde{d}_j}}
$$

在论文中，提到了两到三层GCN网络在测试中最好，其中X为输入，A为邻接矩阵：

$$
Z = f(X, A) = \text{softmax} (\hat{A}~\text{ReLU}(\hat{A}XW^{(0)}) W^{(1)})
$$

![](GCN.jpg)

如图所示，半监督学习的意思是训练样本中只有部分是打上标签的，而网络要通过打上标签的这些节点预测所有节点的类别。前向传播会使用整张图的节点特征和边结构，最终模型可以输出所有节点的类别概率。

针对已经打上标签的交叉熵如下，其中$f$是类别数：

$$
\mathcal{L} = - \sum_{l \in \mathcal{Y}_L} \sum_{f = 1}^{F} Y_{lf} \ln Z_{lf}
$$

**讨论**：GCN适用于无向图，对有向边和边特征不太能支持，而且装入内存/显存的图不能太大，要不然装不下。

### GCN与CheNet 20261113 第二次阅读

作者24岁已经写出了传世经典，我24岁还在家躺尸。这次没有像上次读论文这样走马观花了。

作者认为传统图模型默认认为相邻的图节点，他们的预测值也很接近，但是作者考虑到了相近的图节点也有可能信息并不相同。传统图节点的loss在下面，其中$\Delta$为拉普拉斯矩阵：

$$
\mathcal{L}=\mathcal{L}_0 + \lambda \mathcal{L_{reg}},\quad \text{with}~ \mathcal{L}_{reg} = \sum_{i,j} A_{ij} || f(X_i) - f(X_j) ||^2 = f(X)^{\top} \Delta f(X)
$$

同时，作者也直接在网络中做到了对图结构的编码。在这个笔记中，我会用我学习时候的顺序讲解我对论文的理解。

类似FNO，那样我们需要正负傅里叶变换，同时需要一个卷积核。FNO层的输入是一个多通道的张量，经过正傅里叶变换后，大家都有一样的频域。只不过这些通道在一个频率下的频域系数各不相同。卷积核是把一个频率内的所有通道都混合了一下。也就是说，其实混的是频域系数。然后再把新的频域系数给安到各自的通道，再经过逆傅里叶变换回到空间域中。

我们再复习一下卷积核。在CNN中，假设输入是一个多通道图片，卷积核则是一种规则，比如这个规则是让3×3内的像素聚合到中心点。这个聚合不只是在一个通道内的3×3，而是同时作用于多个通道的3×3。在FNO中，同频率混合所有通道的矩阵R，就是一个卷积核。

我们再复习一下拉普拉斯矩阵。设无向图的邻接矩阵是A，度数矩阵是D，都对称。然后，得到拉普拉斯矩阵 $\Delta = D - A$。我们给拉普拉斯矩阵归一化：

$$
L = D^{-\frac{1}{2}} \Delta  D^{-\frac{1}{2}} = I - D^{-\frac{1}{2}} A D^{-\frac{1}{2}}
$$

L是半正定的，且L的特征值在$[0,2]$内。这就是论文中是如何把图结构也放进网络本体中的依据。

我们复习一下线性代数中的特征值与特征向量:

$$
Lu = \lambda u
$$

u是矩阵A的特征向量。一个N×N的的矩阵，最多有N的不一样的特征值和N个线性无关的向量。这些线性无关的特征向量就是对应着傅里叶变换中的基底函数。实对称矩阵的不同特征的特征向量一定是正交的，且实对称阵一定可以对角化，有

$$
L = Q Λ Q^{\top}
$$

此时，我们把λ看成频率，把Q和$Q^T$看成傅里叶变换中的正逆变换需要的基底函数集合，一个特征向量就是一个基底函数。注意，不同的矩阵，对应的频域是不一样的（特征值不一样，特征向量不一样），和FNO不一致。FNO是默认的这些频率还有正余弦函数。

$$
Lx = Q Λ Q^{\top}x
$$

我们给这个频域输入一个向量x，x由每个节点的一个特征组成。和FNO同理，用乘法$Q^{\top}x$做正傅里叶变换，也就是求出频域系数。然后和对角矩阵相乘，相当于在频域内不同频率中，做了一次频域系数和频率的乘法。然后再经过Q，进行傅里叶逆变换。

现在的问题是，每个图都不一样，也就是每个图的特征值和特征向量都不一样（频率和基底都不一样，特征向量是空域的基函数）。如何能做一个跨图适应的卷积模型呢？

在这里，既然每张图的特征向量和特征值都不同，但是我们还得做出一个统一的卷积核能在所有图上都适用。我们干脆把所有的频率都按照某种规则转化，这样即使不同图的频率都不一样，但是这个规则是一样的，我们就能算。我们把这个规则叫做滤波器，就是调节哪些频率应该占比大，哪些频率占比小。

那么，我们如何造这个滤波器呢？由切比雪夫多项式：

$$
T_0(z) = 1 \\
T_1(z) = z \\
T_n(z) = 2zT_{n-1}(z) - T_{n-2}(z)
$$

为什么要用切比雪夫多项式？因为它的性质很优秀，定义域是[-1,1]时候，值域是[-1,1]。泰勒展开的高阶多项式太容易数值爆炸了，而且高度共线，而切比雪夫多项式的多项式彼此正交独立。为了让λ从[0,2]变为[-1,1]，需要预处理一步：

$$
\tilde{Λ} = \frac{2}{\lambda_{max}}  Λ - I
$$

可以推出：

$$
\tilde{L} = \frac{2}{\lambda_{max}}  L - I
$$

由于真的给每个矩阵算特征值太费劲了，干脆直接令 $\lambda_{max} = 2$。有：

$$
\tilde{L} = L - I
$$

我们再回头看一下带入对角矩阵的切比雪夫公式：

$$
g_{\theta '}(\Lambda) = \sum^K_{k=0} \theta_k' T_k (\tilde{\Lambda})
$$

设滤波器是g，$\theta$是多项式的可学习权重，设x是节点向量，我们把上述公式带回到正逆变换中：

$$
g_{\theta'} * x = Q g_{\theta'} Q^{\top}x
$$

在这个公式中，如果老老实实算的话，时间复杂度太高了。设图有N个节点，求出特征向量和特征矩阵需要$O(N^3)$，把特征向量的矩阵和输入向量x乘一起以及最后左乘矩阵$Q$需要做两次$O(N^2)$。

因此，我们把上述公式给化简。

利用矩阵的正交性质：

$$
(Q \Lambda Q^\top)^k =  Q \Lambda^k Q^\top
$$

有：

$$
\begin{aligned}
g_{\theta'} * x 
&= Q g_{\theta'}(\Lambda) Q^{\top}x \\
&= Q \sum^K_{k=0} \theta_k' T_k (\tilde{\Lambda}) Q^{\top}x \\
&= \sum^K_{k=0} \theta_k' T_k (Q \tilde{\Lambda} Q^{\top})x \\
&= \sum^K_{k=0} \theta_k' T_k (\tilde{L})x
\end{aligned}
$$

于是作者把烦人的矩阵正逆变换给去掉了。

作者发现，卷积核在一层内的感受野太大，不如多层内的反复聚合小感受野的结果。也就是说，作者把多项式的k设置为1。把上述公式展开有：

$$
\begin{aligned}
g_{\theta'} * x 
&= \sum^1_{k=0} \theta_k' T_k (\tilde{L})x 
&= \theta_0' T_0 (\tilde{L})x + \theta_1' T_1 (\tilde{L})x \\
&= \theta_0' x + \theta_1' \tilde{L} x
\end{aligned}
$$

我们把切比雪夫多项式的每一项都当作频域空间的基函数，这些频域系数是我们人为设定的$\theta'$。

这两个$\theta$就有了分工，$\theta_0'$专门是节点自身特征的权重，$\theta_1'$是节点给一阶邻居聚合的归一化权重。

作者担心参数过多过拟合，为了让负号负负得正，把自身与邻居从相减求反差变成相加做平滑，于是强制让$\theta = \theta_0' = -\theta_1'$。

由上述公式可得,这里的L是归一化后的拉普拉斯矩阵,$\tilde{A}$是加了自环的邻接矩阵。

$$
\begin{aligned}
\theta_0' x + \theta_1' \tilde{L} x 
&= \theta (I - \tilde{L})x \\
&= \theta (I - L + I)x \\
&= \theta (2I - L)x \\
&= \theta (I + D^{-\frac{1}{2}}A D^{-\frac{1}{2}})x \\
& \rightarrow \theta (\tilde{D}^{-\frac{1}{2}}\tilde{A} \tilde{D}^{-\frac{1}{2}})x
\end{aligned}
$$

由于$I + D^{-\frac{1}{2}}A D^{-\frac{1}{2}}$ 的特征值在[0,2]，作者认为多层堆叠容易导致数值爆炸，不如先自环，然后再归一化。

由于x只是单通道特征向量，我们把x的通道数扩展，$X \in \mathbb R ^{N × C}$，有公式：

$$
Z = \tilde{D}^{-\frac{1}{2}} \tilde{A} \tilde{D}^{-\frac{1}{2}} X \Theta
$$

让我们回到这篇论文的终极公式：

$$
\begin{aligned}
H^{(l + 1)} 
&= \sigma (\tilde{D}^{-\frac{1}{2}}\tilde{A}\tilde{D}^{-\frac{1}{2}}H^{(l)}W^{(l)}) \\
&= \sigma (\hat{A} H^{(l)}W^{(l)})
\end{aligned}
$$

在这个公式中，刚刚的一堆的数学推导都是在频域中兜了个圈子，化简之后这完全是在空域中进行的运算。

这里的 $\Theta \in \mathbb W ^{C × F}$，就是简单的逐通道融合，两边的$D^{-\frac{1}{2}}$就是考虑了自己入度出度做的归一化。

### GraphSAGE

参考文献：Inductive Representation Learning on Large Graphs（斯坦福大学  2017年发表）

问题：传统transductive直推式学习直接为训练图中每个节点学一个嵌入，但是新加入的节点没有现成的嵌入，而Inductive归纳式学习是学习了一个嵌入函数，新加入的节点可以通过邻居和自己的原有特征更新自己的嵌入。同时，通过采样训练，也解决了GCN更新一个节点需要整张图信息导致面对大图时候效率低下的问题。

![](GraphSAGE.jpg)

**第一步**：随机采样邻居，本文中设置训练层数为2。设要更新的中心节点为$v$，则节点v的幂集为$2^{V}$，节点$v$的邻居集合可表示为：

$$
\mathcal{N} : v \rightarrow 2^{V}
$$

**第二步**：多层邻居由外向内地聚合信息，设$h$为节点的特征向量，$k$为层数，$W$为隐藏参数矩阵

$$
h_v^{(k)} = \sigma (\text{AGGREGATE}({h_v^{(k - 1)}\space|\space\forall u \in \mathcal{N}(v)}))
$$

文中提到了三种聚合函数：

第一种是直接求平均值，好处是快，但是无法表示不同节点传递特征的重要性，这种重要性被平均了

第二种是LSTM，缺点是LSTM训练的数据中顺序会影响聚合特征，图本身是无序的，文中用了给LSTM随机顺序输入邻居规避了这个问题，训练效果不错

第三种是池化，只记录邻居每个特征向量中最突出的那个，又快又好，公式如下：

$$
\text{AGGREGATE}_{k-1}^{pool} = \max ({\space\sigma (W_{\text{POOL}}h_v^{(k)} + b)\space|\space\forall u \in \mathcal{N}(v)})
$$

在聚合了之后，更新节点特征向量：

$$
h_u^{(k - 1)} = \sigma (W^{(k-1)}\cdot\text{CONCAT}(h_u^{k},\space h_{\mathcal{N}(v)}^{(k - 1)}))
$$

并做L2归一化：

$$
h_u^{(k - 1)} \leftarrow \frac{h_u^{(k-1)}}{\| h_u^{k - 1} \|_2} 
$$

在第二轮阅读中，这种concat聚合的W其实看成是两个W，一个用于变换节点自己的信息，一个用于变换聚合其他节点的信息，这样有助于减少过平滑。

**第三步**：若节点无标签，则本文也采用了图中相邻节点特征向量接近的假设，求loss。文中采用了随机游走的形式，抽取了在路径上和$z$接近的节点，设节点$u$和$v$离得很近，和$n$离得很远，规定节点间点积越大越相似，下面公式是一个节点的loss

$$
\mathcal{J}_{\mathcal{G}}(z_u) = -\log(\sigma (z_u^{\top} z_v)) - Q \cdot \mathbb{E}_{v_n \sim P_n(v)} \log (\sigma (- z_u^{\top} z_{v_n} )) \quad
$$

其中负样本期望项可以用 Q 个负样本近似为：

$$
Q \cdot \mathbb{E}_{v_n \sim P_n(v)} \log (\sigma (-z_u^{\top} z_n)) \approx \sum_{i=1}^{Q} \log (\sigma ( - z_u^{\top} z_{n_i} ))
$$

**讨论**：论文对于大图的解决方案是每一层随机抽几个，例如论文中只算了两层，第一层（外层）抽25个节点，第二层（内层）抽10个节点，设$batch_size = 512$，在所有抽到的节点都不相互重合的最差情况下，需要计算$512+512×10+512×10×25$个节点

### GAT

参考文献：Graph Attention Networks（剑桥大学、MILA/蒙特利尔大学、马德里自治大学  2018年发表）

问题：GCN只能通过图的结构（邻接矩阵）学习节点对节点的重要性，缺少灵活性；GraphSAGE只能抽取节点的部分邻接节点。本文提出了一种注意力机制的图模型，能聚合节点的所有邻接节点，而且能学习节点间的多种重要性。

![](GAT.jpg)

单头注意力：

我们想知道邻居节点j对当前节点i的重要性，其中$h$是隐藏嵌入，$c$是注意力分数：

$$
h_i' = \sigma(\sum_{j \in \mathcal{N}_i} c_{ij} Wh_j)
$$

注意力分数$c$的计算公式，套了一层softmax：

$$
c_{ij} = \frac{\exp (e_{ij})}{\sum_{k \in \mathcal{N}_i} \exp (e_{ik})}
$$

其中，$a$是参数向量，$Wh$已经变成向量了，$e$是标量，$e$的计算公式是：

$$
e_{ij} = \text{LeakyReLU}(a^{\top}(Wh_i \| Wh_j))
$$

二刷知识点：在一个头中，比如节点B和C都是节点A和D的邻居。在经过线性变换之后，B和C的分数排名不会变。假设A和B关系离得近，D和C关系离得近，在上面的第三个公式中，B和C节点的$Wh_j$在一个头中是一样的。所以只用一个头，某些情况下没办法表示出来同一个节点对于不同邻居节点的重要性排名。

多头注意力：

文中提到只有单头注意力还不太够，为此论文设置了8个头，有8个注意力分数，每个头都用来学习所有邻居的不同的特征，在每个单头得到的隐藏嵌入的基础上拼接而成：

$$
h_i' = \|_{k = 1}^{K} \sigma(\sum_{j \in \mathcal{N}_i} c_{ij}^k W^kh_j)
$$

如果是最后一层，则直接输出8个头的平均值：

$$
h_i' = \sigma(\frac{1}{K} \sum_{k = 1}^{K} \sum_{j \in \mathcal{N}_i} c_{ij} Wh_j) 
$$

讨论：存储复杂度降到了和边以及节点的数量线性相关。在稀疏图上，GPU不一定比CPU优势明显，因为图的数据往往访存不连续。而且本文中提到的GAT的感受野受限于网络层数。本文提到领域重叠会重复计算。本文没把边特征也加入注意力分数。


### GIN

参考文献：How Powerful are Graph Neural Networks?（MIT、斯坦福大学  2019年发表）

Graph Isomorphism Network（图同构网络），本文同样讨论了图神经网络的通用步骤，同时指明了图神经网络的精度上限，并指出聚合函数的种类对于精度有决定性影响。

论文中提到了Weisfeiler-Lehman Test，WL测试。在图论中，判断两个图是否同构，即判断两个图的拓扑结构是否一模一样是难题。WL测试则通过每个节点Hash值组合成整张图的集合可以判断大部分图是否为同构。

主要分为三个步骤，和图神经网络步骤相仿：

1. 聚合，收集邻居标签，对应到神经网络的通用公式是：

$$
a_v^{(k)} = \text{AGGREGATE}^{(k)}(\{h_u^{(k-1)}~:~u \in \mathcal{N}(v)\})
$$

在数学上，单射指的是不同的输入一定能得到不同的输出，WL更新标签相当于单射，因此能区分更多异构图。但是神经网络中的一些聚合函数会丢失信息，例如GCN的平均值和GraphSAGE的最大池化，这就让即使节点的邻居有较大不同，聚合之后的嵌入也有概率接近或相同。

论文中给出了三种聚合函数的表达能力，从理论角度说为什么GCN和GraphSAGE天然地比GAT准确率差一点：

$$
\text{SUM} > \text{MEAN} > \text{MAX}
$$

在GIN中，聚合函数用的是$\text{SUM}$

2. 更新，WL主要用的是hash，对应通用公式是：

$$
h_v^{(k)} = \text{COMBINE}(h_v^{(k-1)}, a_v^{(k)})
$$

在GIN中，更新节点是直接加，并可以调参，决定保留节点多少自己的信息。在本文中，MLP指的是多层感知机，是一种前馈神经网络结构。一个MLP通常包含输入层、隐藏层和输出层。论文中提到，只有单层网络表达能力有限，而网络中只要包含至少一个隐含层，那就几乎可以逼近任何复杂的连续函数，可以逼近单射的效果。为此，论文也认为神经网络的表达能力上限是WL。

$$
h_v^{(k)} = \text{MLP}^{(k)}((1 + \epsilon)h_v^{(k-1)} + \sum_{u \in \mathcal{N}(v)} h_u ^ {(k - 1)})
$$

3. Readout，如果需要把图的每个节点都汇总的话，通用公式如下：

$$
h_G = \text{READOUT}(h_v^{(K)}~:~u \in G)
$$

论文中也提到可以把不同层数表示的图拿来做拼接：

$$
h_G =  \text{CONCAT}(\text{READOUT}(h_v^{(k)}~:~u \in G) | k = 1,...,K) 
$$

在 EDA 中，不同 GNN 层数可以对应不同范围的电路结构信息。例如第1层可能更偏向局部 wire/pin/cell 邻接关系，第2层可能覆盖更远的 netlist 连接或 RC tree 邻域，更深层可能涉及 timing path 上更大范围的传播关系。因此，把不同层的图表示拼接起来，可能有助于同时利用局部寄生信息和更全局的时序结构信息。

## Graph Transformer

### Graphormer

参考文献：Do Transformers Really Perform Bad for Graph Representation?（微软亚洲研究院、北京大学、中国科学技术大学  2021年发表）

问题：transformer在图中准确率不高，是因为本身适配的任务天然带有顺序，而图是无序的。此外，Transformer原公式中很难注意到到图这样有明显的路径编码。论文用Transformer的机制，给隐藏层加上额外的中心性、边和最短距离编码，论证了Transformer在图中也很实用。

![](Graphormer.jpg)

中心性编码：文中给每个节点一个特征向量，加上这个节点的入度和出度对应的同维度向量（无向图只用一个向量就够了）。注意，即使是不同节点，度数相同则对应的度向量也是一致的。公式中$h$是节点的嵌入向量。

$$
h_i' = h_i + z_{deg(v_i)^+} + z_{deg(v_i)^-}
$$

和Transformer类似地，$h$嵌入点积三个参数矩阵，$d$是隐藏维度，并缩放，得到初始注意力分数，这里的分数是一个标量，表示节点$v_i$和$v_j$的初始注意力分数：

$$
a_{ij} = \frac{(h_i'W_Q) \cdot (h_j'W_K)^{\top}}{\sqrt{d}}
$$

距离编码：文中维护一个距离矩阵（Spatial），这个矩阵作为参数更新。矩阵中的每一项都是两个节点的最短距离$\text{DFS} (v_i, v_j)$，每个距离都是标量，而且不同节点间的相同距离的参数值是一致的。

$$
b_{ij} = \phi_{(v_i, v_j)}  = \text{SPD} (v_i, v_j) 
$$

边编码：每个边有一个特征向量$e$，在不同节点和节点的最短路径中，边的序号相同则参数向量$w^E$相同，边分数$c_{ij}$的计算方式是：

$$
\frac{1}{N} \sum_{n=1}^{N}x_{e_n}(w_n^E)^{\top}
$$

综上，单头注意力每个节点的注意力分数是：

$$
A_{ij} = a_{ij} + b_{ij} + c_{ij}
$$

论文中还调整了前馈神经网络和多头注意力机制的顺序，MHA是多头注意力，FFN是前馈神经网络，LN是层归一化：

$$
\begin{aligned}
h'^{(l)} &= \mathrm{MHA}\left(\mathrm{LN}\left(h^{(l-1)}\right)\right) + h^{(l-1)} \\
h^{(l)} &= \mathrm{FFN}\left(\mathrm{LN}\left(h'^{(l)}\right)\right) + h'^{(l)}
\end{aligned}
$$

### GraphGPS

参考文献：Recipe for a General, Powerful, Scalable Graph Transformer（Mila/蒙特利尔大学、麦吉尔大学、南洋理工大学、Valence Discovery  2022年发表）

问题：这篇文章说传统GCN通过多层网络可以感知到很远的节点，但是可能导致节点嵌入过平滑和信息丢失的问题。Transformer由于时间复杂度的限制，以及自身没有结构性编码，很难在图中准确地感知其余节点。本文提出了两个编码：位置性编码（PE，position Encoding）和结构性编码（SE，structure Encoding），并在节点的局部用了MPNN，用线性transformer做全局感知，有效解决了上述问题。

![](GraphGPS.jpg)

设X为节点嵌入，E为边嵌入，A为邻接矩阵，MPNN只看与自己直接相邻的节点，Transformer则看全局的节点，则有如下公式：

$$
X^{l+1}, E^{l+1} = \text{GPS}^l(X^l, E^l, A)
$$

其中，文中 MLP 是 2 层，隐藏维度为 2×D，激活函数 ReLU：

$$
\begin{aligned}
\hat{X^{l+1}}_T &= \text{GLOBALATTN}^l(X^l)\\
\hat{X^{l+1}}_M, E^{l+1} &= \text{MPNN}(X^l, E^l, A)\\
X^{l+1}_T &= \text{BatchNorm}(\text{Dropout}(\hat{X^{l+1}}_T) + X^l)\\
X^{l+1}_M &= \text{BatchNorm}(\text{Dropout}(\hat{X^{l+1}}_M) + X^l)\\
X^{l+1} &= \text{MLP}(X^{l+1}_T + X^{l+1}_M)
\end{aligned}
$$

在初始化中，论文根据相对编码（描述两个节点间的关系）和非相对编码（描述节点自己）给初始的节点和边嵌入赋予不同的值。相对编码中，会根据$PE(G)$和$SE(G)$生成$P_{edge}$和$S_{edge}$，在非相对编码则生成的是$P_{node}$和$S_{node}$

其中的$N$是节点数，$E$是边数，$D$是隐藏维度，$⨁$在文中为拼接和线性投影，统一的公式如下：

$$
\begin{aligned}
X^0 \leftarrow ⨁_{node} (\text{NodeEncoder}(X), P_{node}, S_{node}) \in \mathbb{R}^{N \times D}\\
E^0 \leftarrow ⨁_{edge} (\text{EdgeEncoder}(E_{feat}), P_{edge}, S_{edge}) \in \mathbb{R}^{E \times D}
\end{aligned}
$$
