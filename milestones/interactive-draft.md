# Interactively Visualizing NYC's Property Tax System

Faizan Imran

## Goal

My current goal is to allow users to understand NYC's complex property tax implementation system by scrolling through the webpage. I am using `scrollama.js` paired with `d3.js` to break the system down into steps and go over each one using different charts.

For my initial proposal I had intended to allow each user the ability to situtate their own property tax in a larger city-wide schedule but given that New York has over a million properties - processing that amount of data will not be possible on the client-side in an efficient way. The approach that I am taking instead is that of just explaining the system currently in place.

One thing that I have not had the chance to implement yet but what I will be exploring over the coming days is to still include a map at the end, and cluster the properties by neighborhoods to also visually map where different property types are concentrated.

## Data Challenges

The dataset that I am working with is very large (11 million+ rows, 1.2 million if I filter on the current fiscal year). I am having to come up with different levels of aggregations that I can use to condense the data down to a manageable size. I currently have the data open in a Marimo notebook and I am exporting JSONs for the charts I have as part of the prototype.

## Walk Through

My webpage allows users to learn about the property tax system in NYC as they scroll through the page. I use `d3` to make charts/figures that animate to completion once triggered and have a hover tooltip functionality.

I have the basic structure in place on top of which I will be building in the coming days. Adding more charts and figures to explain the entire system.

## Questions

1. I am having trouble loading the data in using `await d3.json('xyz.json')` which leads to a CORS error that I am trying to debug. For now I am copy pasting the contents of the JSON to make the chart.
2. My visualization currently has a minimum width requirement to be able to run as intended - it shows up fine on all desktop/laptop monitor screens but will not be a good experience on a smartphone - is that limitation acceptable?
