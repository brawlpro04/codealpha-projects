/**
 * quotes.js
 * Local quote collection for QUOTELY.
 * No external API — everything lives here so the app works offline.
 * Each quote: { text, author, category }
 * Categories: Motivation, Life, Wisdom, Creativity, Success, Happiness
 */

const QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "Motivation" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius", category: "Motivation" },
  { text: "Our greatest glory is not in never falling, but in rising every time we fall.", author: "Confucius", category: "Motivation" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", category: "Motivation" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar", category: "Motivation" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", category: "Motivation" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin", category: "Motivation" },
  { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson", category: "Wisdom" },
  { text: "The unexamined life is not worth living.", author: "Socrates", category: "Wisdom" },
  { text: "Knowing yourself is the beginning of all wisdom.", author: "Aristotle", category: "Wisdom" },
  { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey", category: "Wisdom" },
  { text: "The only true wisdom is in knowing you know nothing.", author: "Socrates", category: "Wisdom" },
  { text: "Patience is the companion of wisdom.", author: "Saint Augustine", category: "Wisdom" },
  { text: "We cannot solve our problems with the same thinking we used when we created them.", author: "Albert Einstein", category: "Wisdom" },
  { text: "Life is what happens when you're busy making other plans.", author: "John Lennon", category: "Life" },
  { text: "In the end, it's not the years in your life that count, it's the life in your years.", author: "Abraham Lincoln", category: "Life" },
  { text: "The purpose of our lives is to be happy.", author: "Dalai Lama", category: "Life" },
  { text: "Life is really simple, but we insist on making it complicated.", author: "Confucius", category: "Life" },
  { text: "The good life is one inspired by love and guided by knowledge.", author: "Bertrand Russell", category: "Life" },
  { text: "Life is a flower of which love is the honey.", author: "Victor Hugo", category: "Life" },
  { text: "You only live once, but if you do it right, once is enough.", author: "Mae West", category: "Life" },
  { text: "Creativity is intelligence having fun.", author: "Albert Einstein", category: "Creativity" },
  { text: "You can't use up creativity. The more you use, the more you have.", author: "Maya Angelou", category: "Creativity" },
  { text: "Every child is an artist. The problem is how to remain an artist once we grow up.", author: "Pablo Picasso", category: "Creativity" },
  { text: "Imagination is more important than knowledge.", author: "Albert Einstein", category: "Creativity" },
  { text: "Creativity takes courage.", author: "Henri Matisse", category: "Creativity" },
  { text: "The chief enemy of creativity is good sense.", author: "Pablo Picasso", category: "Creativity" },
  { text: "To live a creative life, we must lose our fear of being wrong.", author: "Joseph Chilton Pearce", category: "Creativity" },
  { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston Churchill", category: "Success" },
  { text: "The road to success and the road to failure are almost exactly the same.", author: "Colin R. Davis", category: "Success" },
  { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau", category: "Success" },
  { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson", category: "Success" },
  { text: "Success is not how high you have climbed, but how you make a positive difference.", author: "Roy T. Bennett", category: "Success" },
  { text: "Opportunities don't happen, you create them.", author: "Chris Grosser", category: "Success" },
  { text: "Happiness is not something ready made. It comes from your own actions.", author: "Dalai Lama", category: "Happiness" },
  { text: "The happiness of your life depends upon the quality of your thoughts.", author: "Marcus Aurelius", category: "Happiness" },
  { text: "Folks are usually about as happy as they make their minds up to be.", author: "Abraham Lincoln", category: "Happiness" },
  { text: "Happiness is when what you think, what you say, and what you do are in harmony.", author: "Mahatma Gandhi", category: "Happiness" },
  { text: "For every minute you are angry you lose sixty seconds of happiness.", author: "Ralph Waldo Emerson", category: "Happiness" },
  { text: "Count your age by friends, not years. Count your life by smiles, not tears.", author: "John Lennon", category: "Happiness" },
  { text: "The most wasted of all days is one without laughter.", author: "E. E. Cummings", category: "Happiness" },
];

const CATEGORIES = ["All", "Motivation", "Life", "Wisdom", "Creativity", "Success", "Happiness"];
