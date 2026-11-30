// Wal.K parametric concept shell — intentionally non-anatomical placeholder.
foot_length, foot_width, collar_high and stretch_closure are supplied by the creator.
$fn = 48;
foot_length = 260;
foot_width = 100;
collar_high = 0;
stretch_closure = 0;

scale_x = foot_length / 260;
scale_y = foot_width / 100;

// A rounded slab plus abstract upper volumes. This is a shape study only.
module rounded_box(size=[260,100,24], r=12) {
    minkowski() {
        cube([size[0]-2*r, size[1]-2*r, size[2]-2*r], center=true);
        sphere(r=r);
    }
}
module shoe_concept() {
    // outsole / midsole mass
    translate([0,0,12]) scale([scale_x,scale_y,1])
        rounded_box([260,100,24], 10);
    // softened upper body
    translate([0,0,36]) scale([scale_x,scale_y,1])
        hull() {
            translate([-42,0,0]) scale([1.2,1,0.75]) sphere(r=52);
            translate([54,0,-10]) scale([1.25,1,0.65]) sphere(r=44);
        }
    // collar silhouette: high option adds a raised rear volume
    if (collar_high == 1)
        translate([-82,0,58]) scale([scale_x,scale_y,1]) sphere(r=38);
    else
        translate([-84,0,46]) scale([scale_x,scale_y,0.75]) sphere(r=29);
    // Closure concept: lace rails or elastic bridge volume
    if (stretch_closure == 1)
        translate([8,0,65]) scale([scale_x,scale_y,1]) hull() {
            translate([-18,-22,0]) sphere(r=10);
            translate([22,22,0]) sphere(r=10);
        }
    else
        for (i=[-2:2])
            translate([20+i*13, i*7, 63]) rotate([0,0,20])
                sphere(r=4);
    // abstract three-part ornament at heel-side
    translate([-96,foot_width*scale_y/2+8,42]) scale([scale_x,scale_y,1])
        union() {
            sphere(r=11);
            translate([12,4,0]) sphere(r=8);
            translate([7,-11,0]) sphere(r=7);
        }
}
shoe_concept();
